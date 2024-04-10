import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Mentor } from './mentor.entity';
import { JobTitle } from './job-title.entity';
import { JobType } from './job-type.entity';
import { User } from './user.entity';

@Entity()
export class Experience {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, (user: User) => user.education, {
        createForeignKeyConstraints: false,
    })
    user: User;

    @Column()
    userId: number;

    @Column({ nullable: true })
    company?: string;

    @Column({ nullable: false })
    startDate?: Date;

    @Column({ nullable: false })
    endDate?: Date;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    description: string;

    @ManyToMany(() => JobTitle, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    @JoinTable()
    jobTitle: JobTitle[];

    @ManyToOne(() => JobType, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    jobType?: JobType;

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
