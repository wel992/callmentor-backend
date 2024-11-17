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
    OneToMany,
} from 'typeorm';
import { UserRole } from './userRole.entity';
import { File } from './file.entity';
import { Education } from './education.entity';
import { Experience } from './experience.entity';
import { Exclude } from 'class-transformer';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email: string;

    @Column({ nullable: true })
    eduEmail: string;
    
    @Column({ nullable: true })
    passwordHashed: string;

    @Column({ nullable: true })
    firstName?: string;

    @Column({ nullable: true })
    lastName?: string;

    @ManyToOne(() => File, {
        nullable: true,
        eager: true,
        createForeignKeyConstraints: false,
    })
    avatar?: File;

    @Column({ nullable: true })
    avatarId?: number;

    @ManyToMany(() => UserRole, {
        createForeignKeyConstraints: false,
    })
    @JoinTable()
    userRoles: UserRole[];

    @Column({ default: () => '0' })
    isSuperadmin: boolean = false;

    @Column({ default: () => '0' })
    loginAttempt: number = 0;

    @Column({ default: () => '0' })
    verificationEmailAttempt: number = 0;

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

    @OneToMany(() => Education, (education: Education) => education.user)
    education: Education[];

    @OneToMany(() => Experience, (experience: Experience) => experience.user)
    experience: Experience[];

    @Column({ default: () => new Date(2020, 1, 1) })
    lastLockoutTime: Date;

    toJSON () {
        delete this.passwordHashed;
        return this;
    }
}
