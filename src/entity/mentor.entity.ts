import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Field } from './field.entity';
import { Company } from './company.entity';

/**
 * 从业者所在领域
 */
@Entity()
export class Mentor {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => User, { createForeignKeyConstraints: false })
    @JoinColumn()
    user: User;

    @ManyToOne(() => Field, { createForeignKeyConstraints: false })
    field: Field;

    // jobTitle: JobTitle;

    @ManyToOne(() => Company, { createForeignKeyConstraints: false })
    company: Company;

    @Column()
    entryDate: Date;

    @Column({
        type: 'longtext',
    })
    searchIndex: string;

    @Column({ type: 'varchar', length: 255 })
    linkedinUrl: string;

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
