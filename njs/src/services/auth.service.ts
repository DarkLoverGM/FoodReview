import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from '../entity/user.entity';
import { FirebaseService } from './firebase.service';
import { ReviewAuthor } from '../entity/review-author.entity';
import { UserReaction } from '../entity/user-reaction.entity';
import type {
  AuthLoginDto,
  AuthRegisterDto,
  FirebaseLoginDto,
} from '../DTO/request.dto';
import {
  jwtSecret,
  SOCKET_AUDIENCE,
  type SessionUser,
} from '../guards/jwt-auth.guard';
import { slugify } from '../utils/slugify';
import { isAdmin } from '../guards/admin.guard';

/** No photo yet: the front-end shows the name's initials */
const DEFAULT_AVATAR = '';

/** Lifetime of a socket token: only needed to open (or reopen) the connection. */
const SOCKET_TOKEN_SECONDS = 10 * 60;

export interface SessionProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  /** Can open the admin pages (spot management) */
  isAdmin: boolean;
}

// Email + password accounts for the blog-app. Each USERS row gets a matching review_author row
// (same id) so the user's comments / reviews show their name and avatar.
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(ReviewAuthor)
    private readonly authors: Repository<ReviewAuthor>,
    @InjectRepository(UserReaction)
    private readonly reactions: Repository<UserReaction>,
    private readonly firebase: FirebaseService,
  ) {}

  async register(dto: AuthRegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.existsBy({ email }))
      throw new ConflictException('Email already exists');

    const user = await this.users.save(
      this.users.create({
        email,
        username: await this.freeUsername(dto.name),
        password: await bcrypt.hash(dto.password, 10),
        avatar: DEFAULT_AVATAR,
      }),
    );
    await this.authors.save({
      id: user.id,
      name: dto.name.trim(),
      avatar: DEFAULT_AVATAR,
    });
    return this.session(user, false);
  }

  async login(dto: AuthLoginDto) {
    const user = await this.users.findOneBy({
      email: dto.email.trim().toLowerCase(),
    });
    if (!user?.password || !(await bcrypt.compare(dto.password, user.password)))
      throw new UnauthorizedException('Wrong email or password');
    return this.session(user, dto.remember ?? false);
  }

  /**
   * "Continue with Google": the browser signs in with Google through Firebase Auth (OAuth2) and sends
   * the ID token; we verify it with the Admin SDK and open our own session (same JWT as a password login).
   * Accounts are matched by Firebase uid, then by (Google-verified) email, which links an existing
   * password account; otherwise a new account is created.
   */
  async firebaseLogin(dto: FirebaseLoginDto) {
    const decoded = await this.firebase.verifyIdToken(dto.idToken);
    const email = decoded.email?.trim().toLowerCase();
    if (decoded.firebase.sign_in_provider !== 'google.com')
      throw new UnauthorizedException('Only Google sign-in is supported');
    if (!email || !decoded.email_verified)
      throw new UnauthorizedException('Google account has no verified email');

    let user = await this.users.findOneBy({ firebaseUid: decoded.uid });
    if (!user) {
      user = await this.users.findOneBy({ email });
      if (user) {
        user.firebaseUid = decoded.uid;
        await this.users.save(user);
      } else {
        const name = String(decoded.name ?? '').trim() || email.split('@')[0];
        const avatar = decoded.picture ?? DEFAULT_AVATAR;
        user = await this.users.save(
          this.users.create({
            email,
            username: await this.freeUsername(name),
            password: null,
            firebaseUid: decoded.uid,
            avatar,
          }),
        );
        await this.authors.save({
          id: user.id,
          name: name.slice(0, 100),
          avatar,
        });
      }
    }
    return this.session(user, dto.remember ?? false);
  }

  /** Short-lived token that only opens a Socket.IO connection (refused by the HTTP guard). */
  socketToken(session: SessionUser) {
    const payload: SessionUser = { id: session.id, email: session.email };
    const token = jwt.sign(payload, jwtSecret(), {
      expiresIn: SOCKET_TOKEN_SECONDS,
      audience: SOCKET_AUDIENCE,
    });
    return { token, expiresIn: SOCKET_TOKEN_SECONDS };
  }

  /** No mail service yet: the request is accepted (and logged) without revealing whether the email exists. */
  async forgotPassword(email: string) {
    const exists = await this.users.existsBy({
      email: email.trim().toLowerCase(),
    });
    this.logger.log(
      `Password reset requested (${exists ? 'known' : 'unknown'} email)`,
    );
    return { success: true };
  }

  /** Profile + every toggle of the user (likes, saves, visits, follows, helpful votes). */
  async me(session: SessionUser) {
    const [profile, rows] = await Promise.all([
      this.profile(session.id),
      this.reactions.find({
        where: { userId: session.id },
        order: { id: 'ASC' },
      }),
    ]);
    const of = (kind: UserReaction['kind']) =>
      rows.filter((r) => r.kind === kind).map((r) => r.target);
    return {
      user: profile,
      state: {
        liked: of('like'),
        saved: of('save'),
        visited: of('visit'),
        following: of('follow'),
        helpful: of('helpful'),
      },
    };
  }

  async profile(userId: string): Promise<SessionProfile> {
    const user = await this.users.findOneBy({ id: userId });
    if (!user) throw new UnauthorizedException('User not found');
    let author = await this.authors.findOneBy({ id: user.id });
    if (!author) {
      // Accounts created through the older /users API have no author row yet
      author = await this.authors.save({
        id: user.id,
        name: user.username ?? user.email ?? 'Foodie',
        avatar: user.avatar ?? DEFAULT_AVATAR,
      });
    }
    return {
      id: user.id,
      name: author.name,
      email: user.email ?? '',
      avatar: author.avatar,
      isAdmin: isAdmin(user),
    };
  }

  private async session(user: User, remember: boolean) {
    const payload: SessionUser = { id: user.id, email: user.email ?? '' };
    const expiresIn = remember ? 30 * 24 * 3600 : 24 * 3600; // seconds
    const token = jwt.sign(payload, jwtSecret(), { expiresIn });
    return { token, expiresIn, user: await this.profile(user.id) };
  }

  /** USERS.username is unique (max 50): "Quỳnh Anh" -> "quynh-anh", "quynh-anh-2", ... */
  private async freeUsername(name: string) {
    const base = (slugify(name) || 'foodie').slice(0, 40);
    for (let i = 1; ; i++) {
      const candidate = i === 1 ? base : `${base}-${i}`;
      if (!(await this.users.existsBy({ username: candidate })))
        return candidate;
    }
  }
}
