import type { Relation } from 'typeorm';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
} from 'typeorm';
import type { TasteMetric } from '../interface/review.interface';
import { Review } from './review.entity';

// Detailed write-up and tasting matrix for curated editorial reviews (Table Splitting).
// Address, phone, and hours are omitted here and retrieved via the linked Spot.
@Entity('review_detail')
export class ReviewDetailEntity {
  @PrimaryColumn({ name: 'review_id', type: 'varchar', length: 36 })
  reviewId: string;

  @OneToOne(() => Review, (r) => r.detail, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'review_id' })
  review: Relation<Review>;

  @Column({ name: 'native_name', type: 'varchar', length: 255, nullable: true })
  nativeName: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  transit: string | null;

  @Column({ type: 'json', nullable: true })
  highlights: string[] | null;

  @Column({ type: 'json' })
  gallery: { src: string; caption: string }[];

  @Column({ name: 'hero_caption', type: 'json', nullable: true })
  heroCaption: { kicker: string; title: string; text: string } | null;

  @Column({ type: 'double', default: 0 })
  composite: number;

  @Column({ type: 'json' })
  metrics: TasteMetric[];

  @Column({ name: 'dietary_tags', type: 'json' })
  dietaryTags: string[];

  @Column({ name: 'tasted_on', type: 'varchar', length: 50 })
  tastedOn: string;

  @Column({ type: 'json' })
  body: string[];

  @Column({ name: 'pull_quote', type: 'text' })
  pullQuote: string;

  @Column({ type: 'json' })
  tips: { title: string; text: string }[];

  @Column({ name: 'taste_profile', type: 'json', nullable: true })
  tasteProfile: { label: string; value: number; text: string }[] | null;

  @Column({ name: 'total_logs', type: 'int', default: 0 })
  totalLogs: number;
}
