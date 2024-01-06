import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { MeetingService } from './service/meeting.service';

@Module({
    imports: [TypeOrmModule.forFeature([Meeting])],
    controllers: [MeetingControllerPublic],
    providers: [MeetingService],
    // exports: [],
})
export class MeetingModule {}
