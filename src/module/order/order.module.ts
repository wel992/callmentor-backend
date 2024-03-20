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
import { GeneralEntityService } from '../generalEntity/generalEntity.service';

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
        ]),
        ZoomModule,
        GoogleModule,
        FileModule,
        StripeModule,
        GeneralEntityService
    ],
    controllers: [OrderController],
    providers: [OrderService],
})
export class OrderModule {}
