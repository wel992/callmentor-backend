import { CurrentUser } from '@/decorators/currentUser.decorator';
import {
    Controller,
    ForbiddenException,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Res,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
// import { diskStorage } from 'multer';
import { extname } from 'path';
import { CurrentUserType } from '@/decorators/currentUserType';
import { FileService } from './file.service';
import { Response } from 'express';
import { AzureStorageService, UploadedFileMetadata } from '@nestjs/azure-storage';

/**
 * file controller
 */
@Controller('file')
export class FileController {
    constructor(
        private readonly fileService: FileService,
        private readonly azureStorageService: AzureStorageService
    ) {}

    // for local disk storage
    // not used for now
    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    // @UseGuards(AuthGuard('jwt'))
    // @Post('upload')
    // @UseInterceptors(
    //     FileInterceptor('file', {
    //         storage: diskStorage({
    //             destination: './uploads',
    //             filename: (req, file, cb) => {
    //                 // Generating a 32 random chars long string
    //                 const randomName =
    //                     Array(16)
    //                         .fill(null)
    //                         .map(() => Math.round(Math.random() * 16).toString(16))
    //                         .join('') + new Date().getTime();
    //                 //Calling the callback passing the random name generated with the original extension name
    //                 cb(null, `${randomName}${extname(file.originalname)}`);
    //             },
    //         }),
    //     })
    // )
    // public async uploadFile(
    //     @UploadedFile() file: Express.Multer.File,
    //     @CurrentUser() user: CurrentUserType
    // ) {
    //     return await this.fileService.createFile(file, user);
    // }

    // @Get('/:id')
    // async getFile(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    //     const file = await this.fileService.getFileReadStreamById(id);
    //     return file.pipe(res);
    // }
    // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

    @UseGuards(AuthGuard('jwt'))
    @Post('azure/upload/:isPrivate?')
    @UseInterceptors(FileInterceptor('file'))
    public async UploadedAzureFilesUsingInterceptor(
        @UploadedFile()
        file: UploadedFileMetadata,
        @CurrentUser() user: CurrentUserType,
        @Param('isPrivate') isPrivate?: string
    ) {
        const originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
        // console.log('ori: ' + originalname);
        // Generating a 32 random chars long string
        const randomName =
            Array(16)
                .fill(null)
                .map(() => Math.round(Math.random() * 16).toString(16))
                .join('') + new Date().getTime();
        file = {
            ...file,
            originalname: `${randomName}${extname(file.originalname)}`,
        };
        const storageUrl = await this.azureStorageService.upload(file);
        file = {
            ...file,
            originalname,
            storageUrl:storageUrl ||'',
        };
        return await this.fileService.createFileFromAzure(
            file,
            user,
            isPrivate === 'true'
        );
    }

    @Get('/azure/:id')
    async getAzureFile(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
        const { fileEntity, stream } = await this.fileService.getAzureFileById(id);
        if (fileEntity.isPrivate) {
            throw new ForbiddenException('Permission Denied');
        }
        res.setHeader('Content-type', fileEntity.type);
        return stream.pipe(res);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/azure/private/:id')
    async getAzureFilePrivate(
        @Param('id', ParseIntPipe) id: number,
        @CurrentUser() user: CurrentUserType,
        @Res() res: Response
    ) {
        const { fileEntity, stream } = await this.fileService.getAzureFileById(id);
        if (
            fileEntity.isPrivate &&
            fileEntity.createdById !== user.id &&
            !user.isSuperadmin
        ) {
            throw new ForbiddenException('Permission Denied');
        }
        res.setHeader('Content-type', fileEntity.type);
        return stream.pipe(res);
    }
}
