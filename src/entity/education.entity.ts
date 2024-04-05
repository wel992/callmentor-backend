import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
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
import { School } from './school.entity';
import { Degree } from './degree.entity';
import { Major } from './major.entity';
import { User } from './user.entity';

@Entity()
export class Education {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, (user: User) => user.education, {
        createForeignKeyConstraints: false,
    })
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

    @ManyToOne(() => Major, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    major?: Major;

    @Column({ nullable: true })
    majorId?: number;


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
