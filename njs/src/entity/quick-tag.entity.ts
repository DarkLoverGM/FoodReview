import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import type { TranslatedLocale } from '../interface/review.interface';

// Suggested quick tags for the review creation form
@Entity('quick_tag')
export class QuickTag {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'json', nullable: true })
  translations: Partial<Record<TranslatedLocale, string>> | null;
}
