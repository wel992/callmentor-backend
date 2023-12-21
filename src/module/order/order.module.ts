import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([Service, Mentor, Timeslot])],
    controllers: [OrderController],
    providers: [OrderService],
})
export class OrderModule {}
