import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { ReportStatus } from './reportStatus.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { Inject } from '@nestjs/common';

@Entity()
export class Report {
    constructor(
        @Inject(MailerService)
        private readonly mailerService: MailerService
    ) {}

    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Order, { createForeignKeyConstraints: false })
    @JoinColumn()
    order: Order;

    @Column()
    orderId: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    comment: string;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    platformResponse: string;

    @ManyToOne(() => ReportStatus, { createForeignKeyConstraints: false })
    @JoinColumn()
    reportStatus: ReportStatus;

    @Column({
        default: () => '1',
    })
    reportStatusId: number;

    @Column('decimal', { precision: 10, scale: 2, default: () => '0' })
    refundedPrice: number;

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

    @Column({
        default: false,
        nullable: false,
    })
    ifNeedRefund: boolean;
}
