import { Controller, Param, Get, Res } from '@nestjs/common';
import { IcsService } from './ics.service';
import { Response } from 'express';

@Controller('calendar')
export class IcsController {
    constructor(private readonly icsService: IcsService) {}

    @Get('/:meetingId')
    public async getMeetingIcs(
        @Param('meetingId') meetingId: number,
        @Res() res: Response
    ) {
        const icsString = await this.icsService.createIcsStringWithMeetingId(meetingId);
        res.setHeader('Content-Disposition', 'attachment; filename="event.ics"');
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        // Send the iCal file as a string
        res.send(icsString);
    }
}
