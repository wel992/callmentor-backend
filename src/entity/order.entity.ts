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
import { OrderStatus } from './orderStatus.entity';
import { Service } from './service.entity';
import { Mentee } from './mentee.entity';
import { Mentor } from './mentor.entity';
import { Meeting } from './meeting.entity';
import { Report } from './report.entity';

@Entity()
export class Order {
    @PrimaryGeneratedColumn()
    id: number;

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

    @ManyToOne(() => OrderStatus, { createForeignKeyConstraints: false })
    @JoinColumn()
    orderStatus: OrderStatus;

    @Column({
        default: () => '1',
    })
    orderStatusId: number;

    @ManyToOne(() => Service, { createForeignKeyConstraints: false })
    @JoinColumn()
    service: Service;

    @Column()
    serviceId: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    preMeetingComment?: string;

    @Column({
        nullable: true,
    })
    googleDriveFolderId: string;

    @Column({ nullable: true })
    paymentSession?: string;

    @OneToMany(() => Meeting, (meeting: Meeting) => meeting.order)
    meeting: Meeting[];

    @OneToOne(() => Report, (report: Report) => report.order)
    report: Report;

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

    @Column('decimal', { precision: 10, scale: 2, default: () => '0' })
    totalPrice: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    review: string;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    mentorReviewResponse: string;

    @Column({ default: null })
    reviewAt?: Date;

    @Column({ default: null })
    responseAt?: Date;

    @Column({ default: null })
    endedAt?: Date;

    @Column({ default: null })
    completedAt?: Date;

    
    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    comment: string;
}
