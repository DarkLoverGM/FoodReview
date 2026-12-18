import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  UserReaction,
  type ReactionKind,
} from '../entity/user-reaction.entity';
import { Review } from '../entity/review.entity';
import { ReviewComment } from '../entity/review-comment.entity';
import { NewsletterSubscriber } from '../entity/newsletter-subscriber.entity';
import { RealtimeGateway } from '../gateway/realtime.gateway';
import { ContentService } from './content.service';
import { NotificationService } from './notification.service';

@Injectable()
export class InteractionService {
  constructor(
    @InjectRepository(UserReaction)
    private readonly reactions: Repository<UserReaction>,
    @InjectRepository(Review)
    private readonly reviews: Repository<Review>,
    @InjectRepository(ReviewComment)
    private readonly comments: Repository<ReviewComment>,
    @InjectRepository(NewsletterSubscriber)
    private readonly subscribers: Repository<NewsletterSubscriber>,
    private readonly content: ContentService,
    private readonly realtime: RealtimeGateway,
    private readonly notifications: NotificationService,
  ) {}

  /**
   * Like / save / visit / follow / helpful. `want` = the state to end in (idempotent, so double clicks
   * and retries are harmless); without it the reaction is flipped.
   */
  async toggle(
    userId: string,
    kind: ReactionKind,
    target: string,
    want?: boolean,
  ): Promise<{ active: boolean; count?: number }> {
    const existing = await this.reactions.findOneBy({ userId, kind, target });
    const active = want ?? !existing;

    let changed = false;
    if (active !== !!existing) {
      if (active) {
        // orIgnore: two concurrent requests for the same reaction can't fail on the unique index
        const res = await this.reactions
          .createQueryBuilder()
          .insert()
          .values({ userId, kind, target })
          .orIgnore()
          .execute();
        changed =
          Number((res.raw as { affectedRows?: number })?.affectedRows ?? 0) > 0;
      } else {
        const res = await this.reactions.delete({ userId, kind, target });
        changed = (res.affected ?? 0) > 0;
      }
    }

    let count: number | undefined;
    if (kind === 'helpful') {
      if (changed) {
        if (active) {
          await this.comments.increment({ id: target }, 'helpful', 1);
        } else {
          await this.comments
            .createQueryBuilder()
            .update(ReviewComment)
            .set({ helpful: () => 'GREATEST(helpful - 1, 0)' })
            .where('id = :id', { id: target })
            .execute();
        }
        this.content.invalidate();
      }
      const row = await this.comments.findOne({
        where: { id: target },
        relations: { review: true },
        select: { id: true, helpful: true, review: { slug: true } },
      });
      if (row) {
        count = row.helpful;
        if (changed && row.review?.slug) {
          this.realtime.emitToReview(row.review.slug, 'comment:helpful', {
            slug: row.review.slug,
            commentId: row.id,
            helpful: row.helpful,
          });
        }
      }
    } else if (kind === 'like') {
      if (changed) {
        if (active) {
          await this.reviews.increment({ slug: target }, 'likes', 1);
        } else {
          await this.reviews
            .createQueryBuilder()
            .update(Review)
            .set({ likes: () => 'GREATEST(likes - 1, 0)' })
            .where('slug = :slug', { slug: target })
            .execute();
        }
        this.content.invalidate();
      }
      const row = await this.reviews.findOne({
        where: { slug: target },
        select: { slug: true, likes: true },
      });
      if (row) {
        count = row.likes;
        if (changed) {
          this.realtime.emitAll('review:like', {
            slug: row.slug,
            likes: row.likes,
          });
        }
      }
    }

    if (!changed) return { active, ...(count !== undefined && { count }) };

    // The user's other tabs / devices reload their lists
    this.realtime.emitToUser(userId, 'session:changed', { kind });
    // Following a member (author id = user id) tells them; editorial authors have no account and are skipped
    if (kind === 'follow' && active)
      this.notifications.notify({
        userId: target,
        type: 'follow',
        actorId: userId,
      });
    return { active, ...(count !== undefined && { count }) };
  }

  /** Idempotent: subscribing twice is fine. */
  async subscribe(email: string, lang = 'en') {
    await this.subscribers.upsert({ email: email.trim().toLowerCase(), lang }, [
      'email',
    ]);
    return { success: true };
  }
}
