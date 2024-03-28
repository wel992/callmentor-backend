import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class Notification {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    sendToUserId: number;

    @Column()
    sendFromUserId: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    notificationContent: string;

    @CreateDateColumn({
        default: () => 'getdate()',
    })
    public createdAt: Date;

    @DeleteDateColumn({ default: null })
    deletedAt?: Date;
}
