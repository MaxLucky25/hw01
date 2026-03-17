import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { UserRole } from './enum/user-role.enum.js';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'google_id' })
    googleId: string;

    @Column({ type: 'varchar', name: 'first_name', nullable: true })
    firstName: string | null;

    @Column({ type: 'varchar', name: 'last_name', nullable: true })
    lastName: string | null;

    @Column({ type: 'date', nullable: true })
    birthday: string | null;

    @Column({ type: 'varchar', nullable: true })
    avatar: string | null;

    @Column()
    email: string;

    @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
    role: UserRole;

    @Column({ default: 0 })
    serial: number;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;
}
