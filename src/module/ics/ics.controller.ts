import { Body, Controller, Get, Param, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { IcsService } from './ics.service';

@Controller('calendar')
export class IcsController {
    constructor(private readonly icsService: IcsService) {}

    @Get('/:mentorId')
    public async generateCalendar(
        @Param('mentorId') mentorId: number,
        @Res() res: Response
    ) {
        const cal = await this.icsService.generateCalendar(mentorId);
        res.setHeader('Content-Disposition', 'attachment; filename="event.ics"');
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');

        // Send the iCal file as a string
        res.send(cal.toString());
    }
}
