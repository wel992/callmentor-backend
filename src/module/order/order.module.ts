import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '@/entity/order.entity';
import { Meeting } from '@/entity/meeting.entity';
import { ZoomModule } from '../zoom/zoom.module';
import { MeetingStatus } from '@/entity/meetingStatus.entity';
import { GoogleModule } from '../google/google.module';
import { FileModule } from '../file/file.module';
import { StripeModule } from '../stripe/stripe.module';
import { OrderStatus } from '@/entity/orderStatus.entity';
import { GeneralEntityModule } from '../generalEntity/generalEntity.module';
import { RealtimeModule } from '../realtime/realtime.module';
import { NotificationModule } from '../notification/notification.module';
// import { SchedulerModule } from '../scheduler/scheduler.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ServiceModule } from '../service/service.module';
import { IcsModule } from '../ics/ics.module';
import { Report } from '@/entity/report.entity';
import { ReportStatus } from '@/entity/reportStatus.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Service,
            Mentor,
            Timeslot,
            Order,
            Meeting,
            MeetingStatus,
            OrderStatus,
            Report,
            ReportStatus,
        ]),
        ZoomModule,
        GoogleModule,
        FileModule,
        StripeModule,
        GeneralEntityModule,
        RealtimeModule,
        NotificationModule,
        ScheduleModule,
        ServiceModule,
        GoogleModule,
        IcsModule
    ],
    controllers: [OrderController],
    providers: [OrderService],
    exports: [OrderService]
})
export class OrderModule {}
