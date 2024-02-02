import { Module } from '@nestjs/common';
import { FileController } from './file.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { File } from '@/entity/file.entity';
import { FileService } from './file.service';
import { envConfigObj } from '@/config';
import { AzureStorageModule } from '@nestjs/azure-storage';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, File]),
        AzureStorageModule.withConfig(envConfigObj().azureStorage),
    ],
    controllers: [FileController],
    providers: [FileService],
    exports: [FileService],
})
export class FileModule {}
