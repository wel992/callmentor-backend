import { Module } from '@nestjs/common';
import { GoogleCalendarService } from './googleCalendar.service';
import { GoogleDriveService } from './googleDrive.service';
import { GoogleWPSService } from './googleWPS.service';

@Module({
    imports: [],
    controllers: [],
    providers: [GoogleCalendarService, GoogleDriveService, GoogleWPSService],
    exports: [GoogleCalendarService, GoogleDriveService, GoogleWPSService],
})
export class GoogleModule {}
