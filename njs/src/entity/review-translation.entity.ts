import type { Relation } from 'typeorm';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { TranslatedLocale } from '../interface/review.interface';
import { Review } from './review.entity';

// Relational storage for review translations (replaces untyped translations JSON blob)
@Entity('review_translation')
export class ReviewTranslation {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ name: 'review_id', type: 'varchar', length: 36 })
  reviewId: string;

  @ManyToOne(() => Review, (r) => r.translations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Relation<Review>;

  @Index()
  @Column({ type: 'varchar', length: 10 })
  locale: TranslatedLocale;

  @Column({ type: 'varchar', length: 255, nullable: true })
  dish: string | null;

  @Column({ type: 'text', nullable: true })
  quote: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  badge: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cuisine: string | null;

  @Column({ type: 'json', nullable: true })
  tags: string[] | null;

  @Column({ type: 'json', nullable: true })
  detail: Record<string, any> | null;
}
