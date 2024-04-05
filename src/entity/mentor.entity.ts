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
import { User } from './user.entity';
import { Field } from './field.entity';
import { Location } from './location.entity';
import { Service } from './service.entity';
import Timeslot from './timeslot.entity';
import { JobTitle } from './job-title.entity';
import { MentorStatus } from './mentorStatus.entity';
import { Expertise } from './expertise.entity';
import { Language } from './language.entity';
import { JobType } from './job-type.entity';
import { Experience } from './experience.entity';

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

    @Column()
    userId: number;

    @ManyToOne(() => MentorStatus, {
        createForeignKeyConstraints: false,
        eager: true,
    })
    mentorStatus: MentorStatus;

    @Column({ default: () => '1' })
    mentorStatusId: number;

    @Column('decimal', { precision: 10, scale: 2, default: () => '0' })
    hourlySalary: number;

    @ManyToMany(() => JobTitle, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    jobTitle?: JobTitle;

    @Column({ nullable: true })
    jobTitleId?: number;

    @ManyToMany(() => Field, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    field?: Field;

    @Column({ nullable: true })
    fieldId?: number;

    @Column({ nullable: true })
    company?: string;

    @ManyToOne(() => Location, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    location?: Location;

    @Column({ nullable: true })
    locationId?: number;

    @Column({ nullable: true })
    entryDate?: Date;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    linkedinUrl?: string;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    description?: string;

    @OneToMany(() => Service, (service: Service) => service.mentor)
    service: Service[];

    @OneToMany(() => Service, (service: Service) => service.mentor)
    serviceForSearch: Service[];

    @OneToMany(() => Timeslot, (timeslot: Timeslot) => timeslot.mentor)
    timeslot: Timeslot[];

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

    @ManyToMany(() => Expertise, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    expertise?: Expertise;

    @Column({ nullable: true })
    expertiseId?: number;

    @ManyToMany(() => Language, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    language?: Language;

    @Column({ nullable: true })
    languageId?: number;

    @ManyToOne(() => JobType, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    jobType?: JobType;

    @Column({ nullable: true })
    jobTypeId?: number;
}
