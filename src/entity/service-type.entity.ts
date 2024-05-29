import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity()
export class ServiceType {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ default: 0 })
    order: number;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    workflowConfig: string;

    @Column({
        type: 'varchar',
        length: 5000,
        nullable: true,
    })
    descriptionHtml: string;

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
