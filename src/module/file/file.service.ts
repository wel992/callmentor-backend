import { envConfigObj } from '@/config';
import { CurrentUserType } from '@/decorators/currentUserType';
import { File } from '@/entity/file.entity';
import { UploadedFileMetadata } from '@nestjs/azure-storage';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createReadStream } from 'fs';
import { join } from 'path';
import { Repository } from 'typeorm';
import axios from 'axios';
import { fromUrl } from 'textract';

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

    async getAzureFileById(id) {
        const fileEntity = await this.fileRepo.findOne({ where: { id } });
        return {
            fileEntity,
            stream: await this.getAzureFileReadStream(fileEntity),
        };
    }

    async getAzureFileReadStream(fileEntity: File) {
        if (!fileEntity) {
            return null;
        }
        const response = await axios.get(
            `${fileEntity.location}${envConfigObj().azureStorage.sasKey}`,
            {
                responseType: 'stream',
            }
        );
        return response.data;
    }

    wordCount(url: string) {
        return new Promise((resolve, reject) => {
            fromUrl(url, (err, text) => {
                if (err) {
                    reject(err);
                }
                resolve(text ? text.split(' ').length : 0);
            });
        });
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

    async createFileFromAzure(
        file: UploadedFileMetadata,
        user: CurrentUserType,
        isPrivate: boolean
    ) {
        const fileEntity = new File();
        fileEntity.createdById = user.id;
        fileEntity.location = file.storageUrl.replace(
            envConfigObj().azureStorage.sasKey,
            ''
        );
        fileEntity.size = this.calculateFileSize(parseInt(file.size));
        fileEntity.name = file.originalname;
        fileEntity.type = file.mimetype;
        fileEntity.isPrivate = isPrivate;
        const typesForWordCount = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
        ];
        if (typesForWordCount.includes(file.mimetype)) {
            fileEntity.wordCount =
                ((await this.wordCount(file.storageUrl)) as number) || 0;
        }
        return await this.fileRepo.save(fileEntity);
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
