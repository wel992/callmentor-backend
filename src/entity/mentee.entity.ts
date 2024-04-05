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
import { School } from './school.entity';
import { Degree } from './degree.entity';
import { File } from './file.entity';
import { Major } from './major.entity';

/**
 * mentee
 */
@Entity()
export class Mentee {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => User, { createForeignKeyConstraints: false })
    @JoinColumn()
    user: User;

    @Column()
    userId: number;

    @ManyToOne(() => School, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    school?: School;

    @Column({ nullable: true })
    schoolId?: number;

    @ManyToOne(() => Degree, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    degree?: Degree;

    @Column({ nullable: true })
    degreeId?: number;

    @ManyToOne(() => Field, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    field?: Field;

    @Column({ nullable: true })
    fieldId?: number;

    @Column({ nullable: true })
    graduateAt?: Date;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    linkedinUrl?: string;

    @ManyToMany(() => File, {
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    resumes: File[];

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

    @ManyToOne(() => Major, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    major?: Major;

    @Column({ nullable: true })
    majorId?: number;
}
