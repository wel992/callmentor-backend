import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class ExternalLogin {
    @PrimaryGeneratedColumn()
    id: number;
  
    @ManyToOne(() => User, { createForeignKeyConstraints: false })
    user: User;

    @Column()
    userId: number;

    @Column()
    identityProvider: string;

    @Column()
    externalLoginId: string;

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
