import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
} from 'typeorm';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email: string;

    @Column()
    passwordHashed: string;

    @Column()
    firstName: string;

    @Column()
    lastName: string;

    @Column({ default: () => '0' })
    isSuperadmin: boolean = false;

    @Column({ default: () => '0' })
    loginAttempt: number = 0;

    @Column({ default: () => '0' })
    verificationEmailAttempt: number = 0;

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

export type PartialUser = Partial<User>;
