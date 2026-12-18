import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export const NOTIFICATION_TYPES = ['reply', 'comment', 'follow'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

// Something another user did that concerns this user: replied to their comment, commented on their
// review, followed them. Shown in the header bell, pushed live over Socket.IO and as an FCM web push.
@Entity('notification')
@Index(['userId', 'createdAt'])
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  /** Who receives it */
  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  @Column({ type: 'varchar', length: 10 })
  type: NotificationType;

  /** Who did it (review_author id = user id) */
  @Column({ name: 'actor_id', type: 'varchar', length: 64 })
  actorId: string;

  @Column({ name: 'review_slug', type: 'varchar', length: 255, nullable: true })
  reviewSlug: string | null;

  @Column({ name: 'comment_id', type: 'varchar', length: 64, nullable: true })
  commentId: string | null;

  /** Short excerpt of the comment / reply */
  @Column({ type: 'varchar', length: 200, default: '' })
  excerpt: string;

  @Column({ type: 'boolean', default: false })
  read: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
