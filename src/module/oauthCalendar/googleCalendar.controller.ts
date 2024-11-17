import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GoogleCalendarService } from './googleCalendar.service';
import { calendar_v3 } from '@googleapis/calendar';

@Controller('oauthCalendar')
export class GoogleCalendarController {
    constructor(
        private readonly googleCalendarService: GoogleCalendarService
    ) {}


    @Get('/google')
    @UseGuards(AuthGuard('google-calendar'))
    async googleAuth(@Req() req) {
    }

    @Get('/google/callback')
    @UseGuards(AuthGuard('google-calendar'))
    googleAuthRedirect(@Req() req) {
        // Handle the redirect and return the user info with tokens
        console.log(req.user.accessToken);
        return req.user;
    }

    @Get('test/:token')
    async createTestEvent(@Param('token') token: string){
        const sampleEvent: calendar_v3.Schema$Event = {
            summary: 'Team Meeting',
            location: '123 Main St, Springfield, USA',
            description: 'Discuss project updates and next steps.',
            start: {
            dateTime: '2024-11-20T10:00:00', // Replace with your desired date and time
            timeZone: 'Europe/London', // Replace with the relevant time zone
            },
            end: {
            dateTime: '2024-11-20T11:00:00', // One hour later than the start time
            timeZone: 'Europe/London', // Same time zone as the start
            },
            attendees: [
            { email: 'attendee1@example.com' },
            { email: 'attendee2@example.com' },
            ],
            reminders: {
            useDefault: false,
            overrides: [
                { method: 'email', minutes: 24 * 60 }, // 1 day before
                { method: 'popup', minutes: 10 }, // 10 minutes before
            ],
            },
        };
        var result = await this.googleCalendarService.createEvent(token, sampleEvent);
        console.log(result.id)
    }
}