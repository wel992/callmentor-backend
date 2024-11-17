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
import { MeetingStatus } from '@/entity/meetingStatus.entity';
import { Meeting } from '@/entity/meeting.entity';
import { OrderStatus } from '@/entity/orderStatus.entity';
import { ReportStatus } from '@/entity/reportStatus.entity';
import { IcsModule } from '../ics/ics.module';
import { ServiceModule } from '../service/service.module';
import { Mentee } from '@/entity/mentee.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Timeslot,
            Mentor,
            Order,
            Report,
            Meeting,
            MeetingStatus,
            OrderStatus,
            ReportStatus,
            Mentor,
            Mentee
        ]),
        RealtimeModule,
        NotificationModule,
        MeetingModule,
        StripeModule,
        OrderModule,
        IcsModule,
        ServiceModule,
    ],
    providers: [SchedulerService],
    exports: [SchedulerService],
})
export class SchedulerModule {}
