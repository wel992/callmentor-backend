import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { Paginate, PaginateQuery, Paginated } from 'nestjs-paginate';
import { MeetingService } from './service/meeting.service';
import { Meeting } from '@/entity/meeting.entity';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { GoogleDriveService } from '../google/googleDrive.service';
import { createReadStream } from 'fs';
import { join } from 'path';

@Controller('meeting')
export class MeetingControllerPublic {
    constructor(
        private readonly meetingService: MeetingService,
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly googleDriveService: GoogleDriveService
    ) {}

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
