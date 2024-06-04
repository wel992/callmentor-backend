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
import { Order } from './order.entity';
import { ReportStatus } from './reportStatus.entity';

@Entity()
export class Report {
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
