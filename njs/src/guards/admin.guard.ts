import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';
import { JwtAuthGuard, type SessionUser } from './jwt-auth.guard';

/** ADMIN_EMAILS=a@x.com,b@y.com -> these accounts are admins (lower-cased). */
function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** role = 'admin', or the email is listed in ADMIN_EMAILS. */
export function isAdmin(user: Pick<User, 'role' | 'email'>): boolean {
  return (
    user.role === 'admin' ||
    (!!user.email && adminEmails().has(user.email.toLowerCase()))
  );
}

// Signed in (JwtAuthGuard) AND admin. The role is read from the DB on every request, so
// removing someone's admin role takes effect immediately (no need to wait for their token to expire).
@Injectable()
export class AdminGuard implements CanActivate {
  private readonly jwt = new JwtAuthGuard();

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    this.jwt.canActivate(context); // throws 401 without a valid token
    const req = context
      .switchToHttp()
      .getRequest<Request & { sessionUser: SessionUser }>();
    const user = await this.users.findOneBy({ id: req.sessionUser.id });
    if (!user || !isAdmin(user)) throw new ForbiddenException('Admins only');
    return true;
  }
}
