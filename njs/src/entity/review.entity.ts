import type { Relation } from 'typeorm';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type {
  Area,
  Category,
  MealSlot,
  PriceLevel,
} from '../interface/review.interface';
import { ReviewAuthor } from './review-author.entity';
import { ReviewComment } from './review-comment.entity';
import { ReviewDetailEntity } from './review-detail.entity';
import { ReviewTranslation } from './review-translation.entity';
import { Spot } from './spot.entity';

// One dish review. English text in the columns; other locales in review_translation table.
// Long editorial details live in review_detail table (Table Splitting).
@Entity('review')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 255 })
  dish: string;

  /** Spot name, kept in sync with spot.name (SpotService renames it on every linked review) */
  @Column({ type: 'varchar', length: 255 })
  spot: string;

  @Index()
  @Column({ name: 'spot_id', type: 'varchar', length: 36, nullable: true })
  spotId: string | null;

  // RESTRICT: SpotService refuses to delete a spot that still has reviews
  @ManyToOne(() => Spot, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'spot_id' })
  spotRef: Relation<Spot> | null;

  @Column({ type: 'varchar', length: 255 })
  cuisine: string;

  @Column({ type: 'tinyint' })
  price: PriceLevel;

  @Column({ type: 'varchar', length: 255 })
  neighborhood: string;

  @Index()
  @Column({ type: 'varchar', length: 20 })
  area: Area;

  @Column({ name: 'distance_km', type: 'double' })
  distanceKm: number;

  @Column({ type: 'double' })
  rating: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  badge: string | null;

  @Column({ type: 'varchar', length: 500 })
  image: string;

  /** Additional gallery photos uploaded by the review author */
  @Column({ type: 'json', nullable: true })
  gallery: { src: string; caption: string }[] | null;

  @Column({ type: 'text' })
  quote: string;

  @Column({ type: 'json' })
  tags: string[];

  @Column({ type: 'json' })
  categories: Category[];

  @Column({ type: 'json' })
  slots: MealSlot[];

  @Column({ name: 'author_id', type: 'varchar', length: 64 })
  authorId: string;

  @ManyToOne(() => ReviewAuthor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'author_id' })
  author: Relation<ReviewAuthor>;

  @Column({ type: 'int', default: 0 })
  likes: number;

  @Column({ name: 'comment_count', type: 'int', default: 0 })
  commentCount: number;

  @Column({ name: 'score_taste', type: 'double', nullable: true })
  scoreTaste: number | null;

  @Column({ name: 'score_value', type: 'double', nullable: true })
  scoreValue: number | null;

  @Column({ name: 'score_vibe', type: 'double', nullable: true })
  scoreVibe: number | null;

  get quickScores(): { taste: number; value: number; vibe: number } | null {
    if (
      this.scoreTaste != null &&
      this.scoreValue != null &&
      this.scoreVibe != null
    ) {
      return {
        taste: this.scoreTaste,
        value: this.scoreValue,
        vibe: this.scoreVibe,
      };
    }
    return null;
  }

  /** Lower = more recent (mock data has no real dates) */
  @Column({ type: 'double' })
  recency: number;

  /** Feed order; the first review is the featured one */
  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  @OneToOne(() => ReviewDetailEntity, (d) => d.review, {
    cascade: true,
    nullable: true,
  })
  detail: Relation<ReviewDetailEntity> | null;

  @OneToMany(() => ReviewTranslation, (t) => t.review, { cascade: true })
  translations: Relation<ReviewTranslation>[];

  @OneToMany(() => ReviewComment, (c) => c.review)
  discussion: Relation<ReviewComment>[];
}
