import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RealtimeModule } from '../realtime/realtime.module';
import { NotificationModule } from '../notification/notification.module';
import { MeetingModule } from '../meeting/meeting.module';
import Timeslot from '@/entity/timeslot.entity';
import { StripeModule } from '../stripe/stripe.module';
import { Mentor } from '@/entity/mentor.entity';
import { Order } from '@/entity/order.entity';
import { Report } from '@/entity/report.entity';
import { OrderModule } from '../order/order.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Timeslot, Mentor, Order, Report]),
        RealtimeModule,
        NotificationModule,
        MeetingModule,
        StripeModule,
        OrderModule,
    ],
    providers: [SchedulerService],
    exports: [SchedulerService],
})
export class SchedulerModule {}
