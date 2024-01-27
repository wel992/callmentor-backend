import { Module } from '@nestjs/common';
import { GoogleCalendarService } from './googleCalendar.service';
import { GoogleDriveService } from './googleDrive.service';

@Module({
    imports: [],
    controllers: [],
    providers: [GoogleCalendarService, GoogleDriveService],
    exports: [GoogleCalendarService, GoogleDriveService],
})
export class GoogleModule {}
