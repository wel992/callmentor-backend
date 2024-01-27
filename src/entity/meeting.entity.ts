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
import { Service } from './service.entity';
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
        default: () => 'GETDATE()',
    })
    start: Date;

    @Column({
        default: () => 'GETDATE()',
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

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    preMeetingComment?: string;

    @ManyToOne(() => ZoomMeeting, { createForeignKeyConstraints: false })
    @JoinColumn()
    zoomMeeting: ZoomMeeting;

    @Column()
    zoomMeetingId: number;

    @Column({
        nullable: true,
    })
    googleDriveFolderId?: string;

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
