import { Module } from '@nestjs/common';
import { FileController } from './file.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { File } from '@/entity/file.entity';

@Module({
    imports: [TypeOrmModule.forFeature([User, File])],
    controllers: [FileController],
    providers: [],
    exports: [],
})
export class FileModule {}
