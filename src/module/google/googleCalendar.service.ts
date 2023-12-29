import { Injectable } from '@nestjs/common';
import { GoogleAuth, JWT } from 'google-auth-library';
import { join } from 'path';
import { calendar_v3, calendar, GaxiosPromise } from '@googleapis/calendar';

@Injectable()
export class GoogleCalendarService {
    calendar: calendar_v3.Calendar;

    calendarSummary = 'CallMentorCalendar';

    constructor() {
        const KEYFILEPATH = join(
            __dirname,
            '..',
            '..',
            '..',
            'googleServiceAccountKey.json'
        );

        const SCOPES = [
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/calendar.events',
        ];

        const auth = new GoogleAuth({
            keyFile: KEYFILEPATH,
            scopes: SCOPES,
        });

        this.calendar = calendar({ version: 'v3', auth });
    }

    async addEvent(
        event: calendar_v3.Schema$Event
    ): GaxiosPromise<calendar_v3.Schema$Event> {
        const calendar = await this.createCalendarIfNotExist();
        console.log(calendar);
        return await this.calendar.events.insert({
            calendarId: calendar.id,
            conferenceDataVersion: 1,
            requestBody: event,
        });
    }

    async createCalendarIfNotExist() {
        const listResult = await this.calendar.calendarList.list();
        console.log(listResult.data.items.map(i => i.conferenceProperties));
        let calendar = listResult.data.items.find(
            i => i.summary === this.calendarSummary
        );
        if (!calendar) {
            const calendarRes = await this.calendar.calendars.insert({
                requestBody: {
                    summary: this.calendarSummary,
                    conferenceProperties: {
                        allowedConferenceSolutionTypes: ['hangoutsMeet'],
                    },
                },
            });
            calendar = calendarRes.data;
        }

        return calendar;
    }
}
