import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RealtimeModule } from '../realtime/realtime.module';
import { NotificationModule } from '../notification/notification.module';
import { MeetingModule } from '../meeting/meeting.module';
import Timeslot from '@/entity/timeslot.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Timeslot]),
        RealtimeModule,
        NotificationModule,
        MeetingModule,
    ],
    providers: [SchedulerService],
    exports: [SchedulerService],
})
export class SchedulerModule {}
