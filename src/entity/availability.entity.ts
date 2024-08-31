import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    ManyToMany, JoinTable, ManyToOne,
} from 'typeorm';

import { DayofWeek } from './dayofweek.entity';
import { Service } from './service.entity';
import { Mentor } from './mentor.entity';

@Entity()
export class Availability {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Mentor, {
        createForeignKeyConstraints: false,
    })
    mentor: Mentor;

    @Column()
    mentorId: number;

    @Column()
    start: Date;

    @Column()
    end: Date;

    @Column()
    timezone: string;

    @ManyToMany(() => DayofWeek,{
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    daysOfWeek: DayofWeek[];

    @ManyToMany(() => Service,{
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    servicesAccepted: Service[];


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