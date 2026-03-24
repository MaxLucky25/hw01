import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    type Relation,
    UpdateDateColumn,
} from 'typeorm';
import { Review } from '../../reviews/entity/review.entity.js';
import { Purchase } from '../../purchases/entity/purchase.entity.js';

@Entity('vinyls')
export class Vinyl {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        name: 'average_score',
        type: 'decimal',
        precision: 4,
        scale: 2,
        default: 0,
    })
    averageScore: number;

    @Column({ type: 'int', unsigned: true })
    price: number;

    @Column()
    image: string;

    @Column()
    name: string;

    @Column({ name: 'author_name' })
    authorName: string;

    @Column()
    description: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
    updatedAt: Date;

    @OneToOne(() => Review, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'first_review_id' })
    firstReview: Relation<Review> | null;

    @OneToMany(() => Purchase, (purchase) => purchase.vinyl)
    purchases: Relation<Purchase[]>;
}
