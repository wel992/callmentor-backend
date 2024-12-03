import { Injectable } from '@nestjs/common';
import { google, calendar_v3 } from 'googleapis';

@Injectable()
export class GoogleCalendarService {
  private calendar: calendar_v3.Calendar;

  constructor() {
    this.calendar = google.calendar('v3');
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string, expiresAt: Date }> {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
    );
  
    oauth2Client.setCredentials({ refresh_token: refreshToken });
  
    const { credentials } = await oauth2Client.refreshAccessToken();
  
    return {
      accessToken: credentials.access_token as string,
      expiresAt: new Date(Date.now() + (credentials.expiry_date || 0)),
    };
  }

  async revokeToken(token: string) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
    );
    await oauth2Client.revokeToken(token);
  }

  async createEvent(accessToken: string, event: calendar_v3.Schema$Event) {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });


    var sss:calendar_v3.Schema$Calendar = {
      description: "Meetings and events from Callmentor.",
      summary:"CallMentorCalendar"
    };

    var newCal = await this.calendar.calendars.insert({
      auth,
      requestBody: sss
    });
  

    const res = await this.calendar.events.insert({
      auth,
      calendarId: newCal.data.id,
      requestBody: event,
    });
    return res.data;
  }

  async updateEvent(
    accessToken: string,
    eventId: string,
    event: calendar_v3.Schema$Event,
  ) {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const res = await this.calendar.events.update({
      auth,
      calendarId: 'primary',
      eventId,
      requestBody: event,
    });
    return res.data;
  }

  async deleteEvent(accessToken: string, eventId: string) {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    await this.calendar.events.delete({
      auth,
      calendarId: 'primary',
      eventId,
    });
    return { message: 'Event deleted' };
  }
}