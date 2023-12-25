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

    @OneToMany(() => Service, (service: Service) => service.mentor)
    service: Service[];

    @OneToMany(() => Timeslot, (timeslot: Timeslot) => timeslot.mentor)
    timeslot: Timeslot[];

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
