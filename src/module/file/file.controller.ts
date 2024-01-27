import { CurrentUser } from '@/decorators/currentUser.decorator';
import {
    Controller,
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
import { diskStorage } from 'multer';
import { extname } from 'path';
import { CurrentUserType } from '@/decorators/currentUserType';
import { FileService } from './file.service';
import { Response } from 'express';

/**
 * file controller
 */
@Controller('file')
export class FileController {
    constructor(private readonly fileService: FileService) {}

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
        return await this.fileService.createFile(file, user);
    }

    @Get('/:id')
    async getFile(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
        const file = await this.fileService.getFileReadStreamById(id);
        return file.pipe(res);
    }
}
