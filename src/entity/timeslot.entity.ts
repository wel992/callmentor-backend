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

    @ManyToOne(() => Mentor, (mentor: Mentor) => mentor.timeslot, {
        createForeignKeyConstraints: false,
    })
    mentor: Mentor;

    @Column()
    mentorId: number;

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

    @ManyToMany(() => Service, (service: Service) => service.Timeslot, {
        createForeignKeyConstraints: false,
    })
    @JoinTable({
        // name: 'timeslot_services_accepted',
        inverseJoinColumn: {
            name: 'servicesAccepted',
            referencedColumnName: 'id',
        },
    })
    servicesAccepted: Service[];

    @CreateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
    })
    createdAt: Date;

    @UpdateDateColumn({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP(6)',
        onUpdate: 'CURRENT_TIMESTAMP(6)',
    })
    updatedAt: Date;

    @DeleteDateColumn({ type: 'timestamp', default: null })
    deletedAt?: Date;
}

export default Timeslot;
