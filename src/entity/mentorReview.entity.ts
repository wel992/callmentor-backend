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
import { File } from './file.entity';
import { WorkPermitType } from './workPermitType.entity';
import { Mentor } from './mentor.entity';

@Entity()
export class MentorReview {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Mentor, { createForeignKeyConstraints: false })
    @JoinColumn()
    mentor: Mentor;

    @Column()
    mentorId: number;

    @ManyToOne(() => File, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    jobOffer?: File;

    @Column({ nullable: true })
    jobOfferId?: number;

    @ManyToOne(() => File, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    workPermit?: File;

    @Column({ nullable: true })
    workPermitId?: number;

    @ManyToOne(() => WorkPermitType, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    workPermitType?: WorkPermitType;

    @Column({ nullable: true })
    workPermitTypeId?: number;

    @Column({ default: () => '0' })
    agreePolicy: boolean = false;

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
