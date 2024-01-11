import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Field } from './field.entity';
import { Company } from './company.entity';
import { Location } from './location.entity';
import { Service } from './service.entity';
import Timeslot from './timeslot.entity';
import { JobTitle } from './job-title.entity';
import { MentorStatus } from './mentorStatus.entity';
import { File } from './file.entity';
import { WorkPermitType } from './workPermitType.entity';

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

    @ManyToOne(() => File, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    jobOffer?: File;

    @Column({ nullable: true })
    jobOfferId?: number;

    @ManyToOne(() => File, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    workPermit?: File;

    @Column({ nullable: true })
    workPermitId?: number;

    @ManyToOne(() => WorkPermitType, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    workPermitType?: WorkPermitType;

    @Column({ nullable: true })
    workPermitTypeId?: number;

    @ManyToOne(() => JobTitle, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    jobTitle?: JobTitle;

    @Column({ nullable: true })
    jobTitleId?: number;

    @ManyToOne(() => Field, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    field?: Field;

    @Column({ nullable: true })
    fieldId?: number;

    @ManyToOne(() => Company, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    company?: Company;

    @Column({ nullable: true })
    companyId?: number;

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
}
