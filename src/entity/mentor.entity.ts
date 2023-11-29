import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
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
import { Location } from './location.entity';
import { Service } from './service.entity';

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
    jobTitle: string;

    @ManyToMany(() => Field, (field: Field) => field.mentor, {
        createForeignKeyConstraints: false,
    })
    @JoinTable({ name: 'mentor_field' })
    field: Field[];

    // @ManyToMany(() => Company, (company: Company) => company.mentor, {
    //     createForeignKeyConstraints: false,
    // })
    // @JoinTable({ name: 'mentor_company' })
    // company: Company[];

    @ManyToOne(() => Company, {
        createForeignKeyConstraints: false,
    })
    company: Company;

    // @ManyToMany(() => Service, (service: Service) => service.mentor, {
    //     createForeignKeyConstraints: false,
    // })
    // @JoinTable({ name: 'mentor_service' })
    // service: Service[];
    @ManyToMany(() => Location, (location: Location) => location.mentor, {
        createForeignKeyConstraints: false,
    })
    @JoinTable({ name: 'mentor_location' })
    location: Location[];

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
