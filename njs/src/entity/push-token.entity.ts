import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

// FCM registration token of one browser of a signed-in user (one user can have several).
// A token belongs to the last user who registered it (shared computer: sign out -> sign in as someone else).
@Entity('push_token')
export class PushToken {
  @PrimaryColumn({ type: 'varchar', length: 512 })
  token: string;

  @Index()
  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  /** UI language of that browser: the push text is written in it */
  @Column({ type: 'varchar', length: 5, default: 'en' })
  lang: string;

  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
