import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Login account (email + bcrypt password, and/or Google through Firebase Auth). The public profile (display name, avatar) is the
// review_author row with the same id, created by AuthService.
@Entity('USERS')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  avatar: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
  username: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true, unique: true })
  email: string | null;

  /** null for accounts created through Google sign-in (Firebase) */
  @Column({ type: 'varchar', length: 100, nullable: true })
  password: string | null;

  /** Firebase Auth uid once the account has signed in with Google */
  @Column({
    name: 'firebase_uid',
    type: 'varchar',
    length: 128,
    nullable: true,
    unique: true,
  })
  firebaseUid: string | null;

  /** 'admin' can manage spots (/api/v1/spots writes). Emails in ADMIN_EMAILS are promoted on sign-in. */
  @Column({ type: 'varchar', length: 20, default: 'user' })
  role: 'user' | 'admin';
}
