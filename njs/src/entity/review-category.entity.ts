import { Column, Entity, PrimaryColumn } from 'typeorm';
import type {
  CategoryOption,
  TranslatedLocale,
} from '../interface/review.interface';
import type { DeepPartial } from '../data/deep-merge';

// Feed filter chips ("all", "pizza", "noodles", ...)
@Entity('review_category')
export class ReviewCategory {
  @PrimaryColumn({ type: 'varchar', length: 20 })
  key: CategoryOption['key'];

  @Column({ type: 'varchar', length: 255 })
  label: string;

  @Column({ name: 'sort_order', type: 'int' })
  sortOrder: number;

  @Column({ type: 'json', nullable: true })
  translations: Partial<
    Record<TranslatedLocale, DeepPartial<CategoryOption>>
  > | null;
}
