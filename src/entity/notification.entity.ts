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

    @ManyToOne(() => User, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    sendToUser?: User;

    @Column()
    sendToUserId: number;

    @ManyToOne(() => User, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    sendFromUser?: User;

    @Column()
    sendFromUserId: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    notificationContent: string;

    @Column({ default: false })
    isRead: boolean;

    @CreateDateColumn({
        default: () => 'getdate()',
    })
    public createdAt: Date;

    @DeleteDateColumn({ default: null })
    deletedAt?: Date;
}
