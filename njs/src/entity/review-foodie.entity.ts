import type { Relation } from 'typeorm';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Foodie, TranslatedLocale } from '../interface/review.interface';
import type { DeepPartial } from '../data/deep-merge';
import { ReviewAuthor } from './review-author.entity';

// "Top foodies" sidebar entry
@Entity('review_foodie')
export class ReviewFoodie {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'author_id', type: 'varchar', length: 64 })
  authorId: string;

  @ManyToOne(() => ReviewAuthor, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author: Relation<ReviewAuthor>;

  @Column({ type: 'int', default: 0 })
  bites: number;

  /** Display string, e.g. "9.4k" */
  @Column({ type: 'varchar', length: 20 })
  likes: string;

  @Column({ name: 'top_badge', type: 'boolean', nullable: true })
  topBadge: boolean | null;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  @Column({ type: 'json', nullable: true })
  translations: Partial<Record<TranslatedLocale, DeepPartial<Foodie>>> | null;
}
