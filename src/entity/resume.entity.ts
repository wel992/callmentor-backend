import {
    Column,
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

    @Column()
    jobTitle: string;

    @ManyToOne(() => File, { createForeignKeyConstraints: false })
    file: File;

    @ManyToOne(() => Mentee, { createForeignKeyConstraints: false })
    mentee: Mentee;

    @UpdateDateColumn({
        default: () => 'getdate()',
        onUpdate: 'getdate()',
    })
    public updatedAt: Date;

    @DeleteDateColumn({ default: null })
    deletedAt?: Date;
}
