import type { Relation } from 'typeorm';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import type {
  ReviewComment as ReviewCommentDto,
  TranslatedLocale,
} from '../interface/review.interface';
import type { DeepPartial } from '../data/deep-merge';
import { Review } from './review.entity';
import { ReviewAuthor } from './review-author.entity';

// Discussion entry on a review's detail page; replies point to their parent comment.
@Entity('review_comment')
export class ReviewComment {
  @PrimaryColumn({ type: 'varchar', length: 64 })
  id: string;

  @Column({ name: 'review_id', type: 'varchar', length: 36 })
  reviewId: string;

  @ManyToOne(() => Review, (r) => r.discussion, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Relation<Review>;

  @Column({ name: 'parent_id', type: 'varchar', length: 64, nullable: true })
  parentId: string | null;

  @ManyToOne(() => ReviewComment, (c) => c.replies, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Relation<ReviewComment> | null;

  @OneToMany(() => ReviewComment, (c) => c.parent)
  replies: Relation<ReviewComment>[];

  @Column({ name: 'author_id', type: 'varchar', length: 64 })
  authorId: string;

  /** Account that posted it through the API (null for the editorial seed content) */
  @Column({ name: 'user_id', type: 'varchar', length: 36, nullable: true })
  userId: string | null;

  @ManyToOne(() => ReviewAuthor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'author_id' })
  author: Relation<ReviewAuthor>;

  @Column({ type: 'varchar', length: 100, nullable: true })
  badge: string | null;

  @Column({ type: 'varchar', length: 255, default: '' })
  meta: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'int', default: 0 })
  helpful: number;

  /** 1–5 stars when the comment is a rated review from the community */
  @Column({ type: 'tinyint', nullable: true })
  rating: number | null;

  @Column({ type: 'json', nullable: true })
  photo: { src: string; caption: string } | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  /** Translated fields only (no replies; each reply row has its own). */
  @Column({ type: 'json', nullable: true })
  translations: Partial<
    Record<TranslatedLocale, DeepPartial<Omit<ReviewCommentDto, 'replies'>>>
  > | null;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
