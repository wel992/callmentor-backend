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
import { Order } from './order.entity';
import { MeetingStatus } from './meetingStatus.entity';
import { ZoomMeeting } from './zoomMeeting.entity';

@Entity()
export class Meeting {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => MeetingStatus, { createForeignKeyConstraints: false })
    @JoinColumn()
    meetingStatus: MeetingStatus;

    @Column()
    meetingStatusId: number;

    @Column({
        default: () => 'GETDATE()',
    })
    start: Date;

    @Column({
        default: () => 'GETDATE()',
    })
    end: Date;

    @ManyToOne(() => Order, { createForeignKeyConstraints: false })
    @JoinColumn()
    order: Order;

    @Column()
    orderId: number;

    @ManyToOne(() => ZoomMeeting, { createForeignKeyConstraints: false })
    @JoinColumn()
    zoomMeeting: ZoomMeeting;

    @Column()
    zoomMeetingId: number;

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

    @Column({ default: null })
    rescheduledStart: Date;

    @Column({ default: null })
    rescheduledEnd: Date;
}
