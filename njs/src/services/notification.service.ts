import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  Notification,
  type NotificationType,
} from '../entity/notification.entity';
import { PushToken } from '../entity/push-token.entity';
import { ReviewAuthor } from '../entity/review-author.entity';
import { User } from '../entity/user.entity';
import { RealtimeGateway, WEB_ORIGINS } from '../gateway/realtime.gateway';
import { FirebaseService } from './firebase.service';

/** What the blog-app receives (GET /auth/me/notifications and the `notification:new` socket event). */
export interface NotificationDto {
  id: number;
  type: NotificationType;
  actor: { id: string; name: string; avatar: string };
  reviewSlug: string | null;
  commentId: string | null;
  excerpt: string;
  read: boolean;
  createdAt: string;
}

export interface NotifyInput {
  userId: string;
  type: NotificationType;
  actorId: string;
  reviewSlug?: string;
  commentId?: string;
  excerpt?: string;
}

const PUSH_TEXT: Record<
  string,
  Record<NotificationType, (actor: string) => string>
> = {
  en: {
    reply: (a) => `${a} replied to your comment`,
    comment: (a) => `${a} commented on your review`,
    follow: (a) => `${a} started following you`,
  },
  vi: {
    reply: (a) => `${a} đã trả lời bình luận của bạn`,
    comment: (a) => `${a} đã bình luận về bài review của bạn`,
    follow: (a) => `${a} đã theo dõi bạn`,
  },
};

const LIST_LIMIT = 30;
const MAX_TOKENS_PER_USER = 10;
const excerptOf = (text: string) =>
  text.length > 140 ? `${text.slice(0, 139).trimEnd()}…` : text;

// Notifications for signed-in users: stored (header bell), sent live over Socket.IO to the user's
// open tabs, and pushed through FCM to every browser where they enabled push notifications.
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
    @InjectRepository(PushToken)
    private readonly tokens: Repository<PushToken>,
    @InjectRepository(ReviewAuthor)
    private readonly authors: Repository<ReviewAuthor>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly realtime: RealtimeGateway,
    private readonly firebase: FirebaseService,
  ) {}

  /**
   * Fire-and-forget from the request that caused it: errors are logged, never thrown, so a failed
   * notification can't fail the comment / follow itself.
   */
  notify(input: NotifyInput) {
    void this.deliver(input).catch((err: unknown) =>
      this.logger.error(`Notification failed: ${String(err)}`),
    );
  }

  private async deliver(input: NotifyInput) {
    // Nobody to tell: own action, or an editorial author without an account
    if (input.userId === input.actorId) return;
    if (!(await this.users.existsBy({ id: input.userId }))) return;

    const row = await this.notifications.save(
      this.notifications.create({
        userId: input.userId,
        type: input.type,
        actorId: input.actorId,
        reviewSlug: input.reviewSlug ?? null,
        commentId: input.commentId ?? null,
        excerpt: excerptOf(input.excerpt ?? ''),
      }),
    );
    const [dto] = await this.toDtos([row]);
    this.realtime.emitToUser(input.userId, 'notification:new', dto);
    await this.push(dto, input.userId);
  }

  private async push(n: NotificationDto, userId: string) {
    if (!this.firebase.enabled) return;
    const rows = await this.tokens.findBy({ userId });
    const byLang = new Map<string, string[]>();
    for (const r of rows) {
      const lang = PUSH_TEXT[r.lang] ? r.lang : 'en';
      byLang.set(lang, [...(byLang.get(lang) ?? []), r.token]);
    }
    const origin = WEB_ORIGINS[0] ?? 'http://localhost:3000';
    const dead: string[] = [];
    for (const [lang, tokens] of byLang) {
      const path = n.reviewSlug
        ? `/reviews/${encodeURIComponent(n.reviewSlug)}${n.commentId ? `#comment-${n.commentId}` : ''}`
        : '/foodies';
      dead.push(
        ...(await this.firebase.send(tokens, {
          title: PUSH_TEXT[lang][n.type](n.actor.name),
          body: n.excerpt,
          link: `${origin}/${lang}${path}`,
          tag: `notification-${n.id}`,
        })),
      );
    }
    if (dead.length) await this.tokens.delete({ token: In(dead) });
  }

  async list(userId: string) {
    const [rows, unread] = await Promise.all([
      this.notifications.find({
        where: { userId },
        order: { createdAt: 'DESC', id: 'DESC' },
        take: LIST_LIMIT,
      }),
      this.notifications.countBy({ userId, read: false }),
    ]);
    return { items: await this.toDtos(rows), unread };
  }

  /** Marks the given notifications (or all of them) as read. */
  async markRead(userId: string, ids?: number[]) {
    await this.notifications.update(
      ids?.length ? { userId, id: In(ids) } : { userId, read: false },
      { read: true },
    );
    return {
      unread: await this.notifications.countBy({ userId, read: false }),
    };
  }

  /** Saves (or moves to this user) the FCM token of one browser. */
  async registerToken(userId: string, token: string, lang: string) {
    await this.tokens.upsert({ token, userId, lang }, ['token']);
    // Keep the newest few: old browsers that never unregistered shouldn't pile up
    const stale = await this.tokens.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
      skip: MAX_TOKENS_PER_USER,
    });
    if (stale.length) await this.tokens.remove(stale);
    return { success: true };
  }

  async unregisterToken(userId: string, token: string) {
    await this.tokens.delete({ token, userId });
    return { success: true };
  }

  private async toDtos(rows: Notification[]): Promise<NotificationDto[]> {
    const ids = [...new Set(rows.map((r) => r.actorId))];
    const actors = ids.length ? await this.authors.findBy({ id: In(ids) }) : [];
    const byId = new Map(actors.map((a) => [a.id, a]));
    return rows.map((r) => {
      const a = byId.get(r.actorId);
      return {
        id: r.id,
        type: r.type,
        actor: {
          id: r.actorId,
          name: a?.name ?? 'Foodie',
          avatar: a?.avatar ?? '',
        },
        reviewSlug: r.reviewSlug,
        commentId: r.commentId,
        excerpt: r.excerpt,
        read: r.read,
        createdAt: r.createdAt.toISOString(),
      };
    });
  }
}
