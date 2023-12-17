import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    ManyToOne,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class File {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, { createForeignKeyConstraints: false })
    createdBy: User;

    @Column()
    createdById: number;

    @Column()
    name: string;

    @Column()
    size: string;

    @Column()
    location: string;

    @CreateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
    })
    public createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
        onUpdate: 'CURRENT_TIMESTAMP(6)',
    })
    public updatedAt: Date;

    @DeleteDateColumn({ type: 'timestamp', default: null })
    deletedAt?: Date;
}
