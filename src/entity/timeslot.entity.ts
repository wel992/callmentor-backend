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
import { Mentor } from './mentor.entity';
import { Service } from './service.entity';

@Entity()
class Timeslot {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Mentor, {
        createForeignKeyConstraints: false,
    })
    mentor: Mentor;

    @Column()
    mentorId: number;

    @Column({
        default: null,
    })
    start: Date;

    @Column({
        default: true,
    })
    isAvailable: boolean;

    @ManyToMany(() => Service, {
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    servicesAccepted: Service[];

    @CreateDateColumn({
        default: () => 'getdate()',
    })
    createdAt: Date;

    @UpdateDateColumn({
        default: () => 'getdate()',
        onUpdate: 'getdate()',
    })
    updatedAt: Date;

    @DeleteDateColumn({ default: null })
    deletedAt?: Date;
}

export default Timeslot;
