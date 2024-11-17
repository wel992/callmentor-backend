import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { GoogleCalendarStrategy } from './googleCalendar.strategy';
import { GoogleCalendarService } from './googleCalendar.service';
import { GoogleCalendarController } from './googleCalendar.controller';

@Module({
  imports: [PassportModule],
  providers: [GoogleCalendarStrategy, GoogleCalendarService],
  controllers: [GoogleCalendarController],
  exports: [GoogleCalendarService],
})
export class GoogleCalendarModule {}