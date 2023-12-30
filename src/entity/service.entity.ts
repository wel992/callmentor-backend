import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { ServiceType } from './service-type.entity';
import { Mentor } from './mentor.entity';
import Timeslot from './timeslot.entity';

@Entity()
export class Service {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Mentor, { createForeignKeyConstraints: false })
    mentor: Mentor;

    @Column()
    mentorId: number;

    @ManyToOne(() => ServiceType, {
        createForeignKeyConstraints: false,
        eager: true,
    })
    serviceType: ServiceType;

    @Column()
    serviceTypeId: number;

    @ManyToMany(() => Timeslot, (timeslot: Timeslot) => timeslot.servicesAccepted, {
        createForeignKeyConstraints: false,
    })
    Timeslot: Timeslot[];

    @Column({ type: 'longtext' })
    description: string;

    @Column()
    duration: number;

    @Column('decimal', { precision: 10, scale: 2 })
    price: number;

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
