import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity()
export class OneTimePassword {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    passwordHash: string;

    @Column()
    expire: Date;

    @Column()
    email: string;

    @CreateDateColumn({
        default: () => 'getdate()',
    })
    public createdAt: Date;

    @UpdateDateColumn({
        default: () => 'getdate()',
        onUpdate: 'getdate()',
    })
    public updatedAt: Date;
}
