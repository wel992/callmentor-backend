import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { ZoomModule } from '../zoom/zoom.module';
import { MeetingService } from './meeting.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([Meeting]),
        ZoomModule,
    ],
    controllers: [MeetingControllerPublic],
    providers: [MeetingService],
    exports: [MeetingService],
})
export class MeetingModule {}
