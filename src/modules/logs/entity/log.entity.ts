import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { LogAction } from './enum/log-action.enum.js';

@Entity('logs')
export class Log {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'enum', enum: LogAction })
    action: LogAction;

    @Column({ name: 'entity_id' })
    entityId: string;

    @Column({ name: 'entity_name' })
    entityName: string;

    @Column({ name: 'user_id' })
    userId: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;
}
