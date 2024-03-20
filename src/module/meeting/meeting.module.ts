import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { ZoomModule } from '../zoom/zoom.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Meeting]),
        ZoomModule,
    ],
    controllers: [MeetingControllerPublic],
    providers: [],
    // exports: [],
})
export class MeetingModule {}
