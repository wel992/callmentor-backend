import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    ManyToOne,
} from 'typeorm';
import { UserRole } from './userRole.entity';

@Entity()
export class Permission {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => UserRole, { createForeignKeyConstraints: false })
    userRole: UserRole;

    @Column()
    userRoleId: number;

    @Column()
    entity: string;

    @Column({ default: () => '0' })
    canCreate: boolean;

    @Column({ default: () => '0' })
    canUpdate: boolean;

    @Column({ default: () => '0' })
    canRead: boolean;

    @Column({ default: () => '0' })
    canDelete: boolean;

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
