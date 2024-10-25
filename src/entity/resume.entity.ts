import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { File } from './file.entity';
import { Mentee } from './mentee.entity';

@Entity()
export class Resume {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({nullable: true})
    jobTitle: string;

    @ManyToOne(() => File, { createForeignKeyConstraints: false })
    file: File;

    @Column()
    fileId: number;
    
    @ManyToOne(() => Mentee, { createForeignKeyConstraints: false })
    mentee: Mentee;

    @Column()
    menteeId: number;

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
