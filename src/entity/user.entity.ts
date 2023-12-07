import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
} from 'typeorm';
import { UserRole } from './userRole.entity';
import { File } from './file.entity';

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

    @ManyToOne(() => File, { nullable: true, eager: true })
    avatar?: File;

    @Column({ nullable: true })
    avatarId?: number;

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
