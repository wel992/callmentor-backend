import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { MeetingService } from './service/meeting.service';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { GoogleDriveService } from '../google/googleDrive.service';
import { GeneralEntityService } from '../generalEntity/generalEntity.service';
import { FileService } from '../file/file.service';
import { File } from '@/entity/file.entity';

@Controller('meeting')
export class MeetingControllerPublic {
    constructor(
        private readonly generalEntityService: GeneralEntityService,
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly googleDriveService: GoogleDriveService,
        private readonly fileService: FileService
    ) {}

    @UseGuards(AuthGuard('jwt'))
    @Post('googleDriveFolder/:meetingId')
    public async uploadFilesToGoogleDriveFolder(
        @CurrentUser() user: CurrentUserType,
        @Param('meetingId') meetingId: number,
        @Body() body: Array<{ id: number }>
    ) {
        const meeting = await this.generalEntityService.get(
            user,
            'Meeting',
            meetingId,
            true
        );
        for (const f of body) {
            const { fileEntity, stream } = await this.fileService.getAzureFileById(f.id);
            const gdFile = await this.googleDriveService.uploadSingleFile(
                fileEntity.name,
                stream,
                fileEntity.type,
                meeting.googleDriveFolderId
            );
            await this.googleDriveService.addPermission(
                gdFile.data.id,
                'writer',
                user.email
            );
        }
        return 'Done!';
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('googleDriveFolder/:folderId')
    public async listFilesInGoogleDriveFolder(
        @CurrentUser() user: CurrentUserType,
        @Param('folderId') folderId: string
    ) {
        const result = await this.googleDriveService.listFiles(folderId);
        return result.data.files;
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/zoomInit')
    public async zoomInit(@Body() body: { meetingNumber: string; role: string }) {
        return {
            signature: this.zoomMeetingService.getSignature(
                body.meetingNumber,
                body.role
            ),
            zak: await this.zoomMeetingService.getZakToken(),
        };
    }
}
