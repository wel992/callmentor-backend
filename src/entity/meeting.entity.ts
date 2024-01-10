import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Mentor } from './mentor.entity';
import { Mentee } from './mentee.entity';
import Timeslot from './timeslot.entity';
import { Service } from './service.entity';
import { Order } from './order.entity';
import { MeetingStatus } from './meetingStatus.entity';

@Entity()
export class Meeting {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => MeetingStatus, { createForeignKeyConstraints: false })
    @JoinColumn()
    meetingStatus: MeetingStatus;

    @Column()
    meetingStatusId: number;

    @ManyToOne(() => Mentor, { createForeignKeyConstraints: false })
    @JoinColumn()
    mentor: Mentor;

    @Column()
    mentorId: number;

    @ManyToOne(() => Mentee, { createForeignKeyConstraints: false })
    @JoinColumn()
    mentee: Mentee;

    @Column()
    menteeId: number;

    @Column({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP()',
    })
    start: Date;

    @Column({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP()',
    })
    end: Date;

    @ManyToOne(() => Service, { createForeignKeyConstraints: false })
    @JoinColumn()
    service: Service;

    @Column()
    serviceId: number;

    @ManyToOne(() => Order, { createForeignKeyConstraints: false })
    @JoinColumn()
    order: Order;

    @Column()
    orderId: number;

    @Column({ type: 'longtext', nullable: true })
    preMeetingComment?: string;

    @Column()
    meetingUrl: string;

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
    deletedAt: Date;
}
