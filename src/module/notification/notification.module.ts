import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationController } from './notification.controller';
import { NotificationService } from './notification.service';
import { Notification } from '@/entity/notification.entity';
import { User } from '@/entity/user.entity';
import { IcsModule } from '../ics/ics.module';

@Module({
    imports: [TypeOrmModule.forFeature([Notification, User]), IcsModule],
    controllers: [NotificationController],
    providers: [NotificationService],
    exports: [NotificationService],
})
export class NotificationModule {}
