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
