import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Area, PriceLevel } from '../interface/review.interface';

// A restaurant / food stall. Reviews point to it through review.spot_id; admins manage the rows
// (/api/v1/spots). Names stay in their original language, so there are no translations.
// `verified = false`: created automatically (backfill from old reviews, or a user typed a new name in
// "Write a review") and still waiting for an admin to check the details.
@Entity('spot')
export class Spot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Index()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  /** Street address shown on the spot page and used for the map */
  @Column({ type: 'varchar', length: 500, default: '' })
  address: string;

  @Index()
  @Column({ type: 'varchar', length: 20 })
  area: Area;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cuisine: string | null;

  @Column({ type: 'tinyint', nullable: true })
  price: PriceLevel | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  phone: string | null;

  /** One line per entry, e.g. "Mon–Fri 7:00–14:00" */
  @Column({ type: 'json', nullable: true })
  hours: string[] | null;

  /** Cover photo: /uploads/... or a remote URL; falls back to the newest review's photo */
  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
