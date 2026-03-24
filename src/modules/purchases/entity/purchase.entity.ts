import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    type Relation,
} from 'typeorm';
import { StatusEnum } from './enum/purchase.enum.js';
import { User } from '../../auth-manage/user/entity/user.entity.js';
import { Vinyl } from '../../vinyls/entity/vinyls.entity.js';

@Entity('purchases')
export class Purchase {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'varchar',
        length: '255',
        name: 'stripe_session_id',
        nullable: true,
    })
    stripeSessionId: string | null;

    @Column({ name: 'user_id' })
    userId: string;

    @Column({ name: 'vinyl_id' })
    vinylId: string;

    @Column()
    amount: number;

    @Column({ type: 'enum', enum: StatusEnum, default: StatusEnum.PENDING })
    status: StatusEnum;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @ManyToOne(() => User, (user) => user.purchases, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;

    @ManyToOne(() => Vinyl, (vinyls) => vinyls.purchases, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'vinyl_id' })
    vinyl: Relation<Vinyl>;
}
