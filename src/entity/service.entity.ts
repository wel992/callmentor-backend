import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';
import { ServiceType } from './service-type.entity';
import { Mentor } from './mentor.entity';

@Entity()
export class Service {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Mentor, { createForeignKeyConstraints: false })
    mentor: Mentor;

    @ManyToOne(() => ServiceType, { createForeignKeyConstraints: false })
    serviceType: ServiceType;

    @Column()
    description: string;

    @Column()
    duration: number;

    @Column()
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
