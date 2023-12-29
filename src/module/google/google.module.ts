import { Module } from '@nestjs/common';
import { GoogleCalendarService } from './googleCalendar.service';

@Module({
    imports: [],
    controllers: [],
    providers: [GoogleCalendarService],
    exports: [GoogleCalendarService],
})
export class GoogleModule {}
