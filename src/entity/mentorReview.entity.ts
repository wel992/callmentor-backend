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
import { ProofOfEmploymentType } from './proofOfEmploymentType.entity';

@Entity()
export class MentorReview {
    @PrimaryGeneratedColumn()
    id: number;

    @OneToOne(() => Mentor, { createForeignKeyConstraints: false })
    @JoinColumn()
    mentor: Mentor;

    @Column()
    mentorId: number;

    @ManyToOne(() => ProofOfEmploymentType, {
        createForeignKeyConstraints: false,
        nullable: true,
    })
    proofOfEmploymentType?: ProofOfEmploymentType;

    @Column({ nullable: true })
    proofOfEmploymentTypeId?: number;

    @ManyToOne(() => File, {
        nullable: true,
        createForeignKeyConstraints: false,
    })
    jobOffer?: File;

    @Column({ nullable: true })
    jobOfferId?: number;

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
