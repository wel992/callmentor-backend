import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { MeetingService } from './meeting.service';

@Controller('meeting')
export class MeetingControllerPublic {
    constructor(
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly meetingService: MeetingService
    ) {}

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

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/getAllMeetingsToBeReminded')
    async getAllMeetingsToBeReminded(){
        return this.meetingService.getAllMeetingsToBeReminded();
    }
}
