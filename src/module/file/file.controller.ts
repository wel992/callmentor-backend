import { CurrentUser } from '@/decorators/currentUser.decorator';
import { User } from '@/entity/user.entity';
import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    StreamableFile,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { Repository } from 'typeorm';
import { File } from '@/entity/file.entity';
import { createReadStream } from 'fs';
import { envConfigObj } from '@/config';
import { CurrentUserType } from '@/decorators/currentUserType';

/**
 * file controller
 */
@Controller('file')
export class FileController {
    @InjectRepository(File)
    private fileRepo: Repository<File>;

    @UseGuards(AuthGuard('jwt'))
    @Post('upload')
    @UseInterceptors(
        FileInterceptor('file', {
            storage: diskStorage({
                destination: './uploads',
                filename: (req, file, cb) => {
                    // Generating a 32 random chars long string
                    const randomName =
                        Array(16)
                            .fill(null)
                            .map(() => Math.round(Math.random() * 16).toString(16))
                            .join('') + new Date().getTime();
                    //Calling the callback passing the random name generated with the original extension name
                    cb(null, `${randomName}${extname(file.originalname)}`);
                },
            }),
        })
    )
    public async uploadFile(
        @UploadedFile() file: Express.Multer.File,
        @CurrentUser() user: CurrentUserType
    ) {
        const fileEntity = new File();
        fileEntity.createdById = user.id;
        fileEntity.location = envConfigObj().general.host + '/uploads/' + file.filename;
        fileEntity.size = this.calculateFileSize(file.size);
        fileEntity.name = file.originalname;
        return await this.fileRepo.save(fileEntity);
    }

    @Get('/:id')
    async getFile(@Param('id', ParseIntPipe) id: number): Promise<StreamableFile> {
        const fileEntity = await this.fileRepo.findOne({ where: { id } });
        const file = createReadStream(join(process.cwd(), fileEntity.location));
        return new StreamableFile(file);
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
