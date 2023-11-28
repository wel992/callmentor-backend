import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Field } from './field.entity';
import { Company } from './company.entity';

/**
 * 从业者(导师)
 */
@Entity()
export class Mentor {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => User, { createForeignKeyConstraints: false })
    @JoinColumn()
    user: User;

    @ManyToMany(() => Field, (field: Field) => field.mentor, {
        createForeignKeyConstraints: false,
    })
    @JoinTable({ name: 'mentor_field' })
    field: Field;

    // jobTitle: JobTitle;

    @ManyToMany(() => Company, (company: Company) => company.mentor, {
        createForeignKeyConstraints: false,
    })
    @JoinTable({ name: 'mentor_company' })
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
