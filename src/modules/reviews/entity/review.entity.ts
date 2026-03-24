import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    type Relation,
} from 'typeorm';
import { Vinyl } from '../../vinyls/entity/vinyls.entity.js';
import { User } from '../../auth-manage/user/entity/user.entity.js';

@Entity('reviews')
export class Review {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'user_id' })
    userId: string;

    @Column({ name: 'vinyl_id' })
    vinylId: string;

    @Column({ type: 'int', unsigned: true })
    score: number;

    @Column({ type: 'text' })
    comment: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @ManyToOne(() => Vinyl, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'vinyl_id' })
    vinyl: Relation<Vinyl>;

    @ManyToOne(() => User, (user) => user.reviews, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;
}
