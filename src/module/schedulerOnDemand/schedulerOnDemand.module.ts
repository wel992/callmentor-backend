import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from '@/entity/notification.entity';
import { User } from '@/entity/user.entity';
import { SchedulerModule } from '../scheduler/scheduler.module';
import { SchedulerOnDemandController } from './schedulerOnDemand.controller';

@Module({
    imports: [
        TypeOrmModule.forFeature([

        ]),
        SchedulerModule
    ],
    controllers: [SchedulerOnDemandController],
})
export class SchedulerOnDemandModule {}
