import {
    AfterInsert,
    AfterLoad,
    AfterUpdate,
    BeforeInsert,
    BeforeUpdate,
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
import { Alias } from 'typeorm/query-builder/Alias';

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

    @Column({ nullable: true })
    jobTitle?: string;

    @ManyToMany(() => Field, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    @JoinTable()
    field: Field[];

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
    @JoinTable()
    expertise: Expertise[];

    // @VirtualColumn({
    //     type: "varchar",
    //     query: (alias) => 
    //     `SELECT STRING_AGG(a.name, ',')
    //     FROM 
    //     (SELECT name FROM expertise
    //     JOIN mentor_expertise_expertise AS me ON me.expertiseId = expertise.id
    //     JOIN mentor on me.mentorId = mentor.id
    //     WHERE mentor.id = ${alias}.id
    //     UNION ALL
    //     SELECT name FROM service_type
    //     JOIN service AS s ON s.serviceTypeId = service_type.id
    //     JOIN mentor ON s.mentorId = mentor.id
    //     WHERE mentor.id = ${alias}.id AND s.isAvailable = 1 
    //     ) a`
    // })
    // tags: string
    @Column({ nullable: true })
    tags: string;

    @BeforeUpdate()
    @BeforeInsert()
    updateTags() {
        this.tags = this.expertise?.map((a)=>a.name).join(',');
    }

    @ManyToMany(() => Language, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    @JoinTable()
    language: Language[];


    @ManyToOne(() => JobType, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    jobType?: JobType;

    @Column({ nullable: true })
    jobTypeId?: number;

    @Column({
        type: 'varchar',
        length: 255,
        nullable: true,
    })
    stripeId?: string;

    @Column({
        default: false
    })
    ifProvideReferral?: boolean
}
