import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    JoinTable,
    ManyToMany,
} from 'typeorm';
import { UserRole } from './userRole.entity';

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

    @ManyToMany(() => UserRole)
    @JoinTable()
    userRoles: UserRole[];

    @Column({ default: () => '0' })
    isSuperadmin: boolean;

    @Column({ default: () => '0' })
    loginAttempt: number;

    @Column({ default: () => '0' })
    verificationEmailAttempt: number;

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
