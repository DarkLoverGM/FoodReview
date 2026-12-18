import { Column, Entity, PrimaryColumn } from 'typeorm';

// Person shown on reviews, comments, foodie lists (separate from USERS, which holds login accounts)
@Entity('review_author')
export class ReviewAuthor {
  /** Readable id, e.g. "julian" */
  @PrimaryColumn({ type: 'varchar', length: 64 })
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 500 })
  avatar: string;

  /** CSS object-position for cropping the avatar, e.g. "30% 30%" */
  @Column({
    name: 'avatar_position',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  avatarPosition: string | null;

  @Column({ type: 'boolean', nullable: true })
  verified: boolean | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;
}
