import { envConfigObj } from '@/config';
import { CurrentUserType } from '@/decorators/currentUserType';
import { File } from '@/entity/file.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createReadStream } from 'fs';
import { join } from 'path';
import { Repository } from 'typeorm';

@Injectable()
export class FileService {
    constructor(
        @InjectRepository(File)
        private readonly fileRepo: Repository<File>
    ) {}

    async getFileReadStreamById(id) {
        const fileEntity = await this.fileRepo.findOne({ where: { id } });
        return this.getFileReadStream(fileEntity);
    }

    getFileReadStream(fileEntity: File) {
        return createReadStream(
            join(
                process.cwd(),
                fileEntity.location.replace(envConfigObj().general.host, '')
            )
        );
    }

    createFile(file: Express.Multer.File, user: CurrentUserType) {
        const fileEntity = new File();
        fileEntity.createdById = user.id;
        fileEntity.location = envConfigObj().general.host + '/uploads/' + file.filename;
        fileEntity.size = this.calculateFileSize(file.size);
        fileEntity.name = file.originalname;
        fileEntity.type = file.mimetype;
        return this.fileRepo.save(fileEntity);
    }

    private calculateFileSize(fileSize: number) {
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        let order = 0;
        while (fileSize >= 1024 && order < sizes.length - 1) {
            order++;
            fileSize = fileSize / 1024;
        }
        return `${fileSize.toFixed(2)} ${sizes[order]}`;
    }
}
