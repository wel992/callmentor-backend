import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { ServiceType } from './service-type.entity';
import { Mentor } from './mentor.entity';
import { File } from './file.entity';

@Entity()
export class Service {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Mentor, { createForeignKeyConstraints: false })
    mentor: Mentor;

    @Column()
    mentorId: number;

    @ManyToOne(() => ServiceType, {
        createForeignKeyConstraints: false,
        eager: true,
    })
    serviceType: ServiceType;

    @Column()
    serviceTypeId: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    description: string;

    @ManyToMany(() => File, {
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    files: File[];

    @Column({ default: () => '0' })
    isAvailable: boolean = false;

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
