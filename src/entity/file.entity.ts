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
        default: () => 'getdate()',
    })
    public createdAt: Date;

    @UpdateDateColumn({
        default: () => 'getdate()',
        onUpdate: 'getdate()',
    })
    public updatedAt: Date;

    @DeleteDateColumn({ default: null })
    deletedAt?: Date;
}
