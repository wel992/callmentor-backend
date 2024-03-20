import { Body, Controller, Get, Param, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { GoogleDriveService } from '../google/googleDrive.service';
import { GeneralEntityService } from '../generalEntity/generalEntity.service';
import { FileService } from '../file/file.service';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from '@/entity/order.entity';

@Controller('meeting')
export class MeetingControllerPublic {
    constructor(
        private readonly generalEntityService: GeneralEntityService,
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly googleDriveService: GoogleDriveService,
        private readonly fileService: FileService,
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
    ) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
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

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('googleDriveFolder/:folderId')
    public async listFilesInGoogleDriveFolder(
        @CurrentUser() user: CurrentUserType,
        @Param('folderId') folderId: string
    ) {
        const orderRec = await this.orderRepo.findOne({where: {googleDriveFolderId:folderId}});
        if(orderRec.menteeId != user.id && orderRec.mentorId != user.id){
            throw UnauthorizedException;
        }
        const result = await this.googleDriveService.listFiles(folderId);
        return result.data.files;
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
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
