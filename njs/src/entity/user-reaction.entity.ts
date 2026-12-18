import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

export const REACTION_KINDS = [
  'like',
  'save',
  'visit',
  'follow',
  'helpful',
] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

// One toggle of a signed-in user: like / save / visit a review (target = slug),
// follow an author (target = author id), mark a comment helpful (target = comment id).
@Entity('user_reaction')
@Index(['userId', 'kind', 'target'], { unique: true })
export class UserReaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  @Column({ type: 'varchar', length: 10 })
  kind: ReactionKind;

  @Column({ type: 'varchar', length: 255 })
  target: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;
}
