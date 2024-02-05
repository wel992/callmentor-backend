import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { MeetingService } from './service/meeting.service';
import { ZoomModule } from '../zoom/zoom.module';
import { GoogleModule } from '../google/google.module';
import { FileModule } from '../file/file.module';
import { GeneralEntityModule } from '../generalEntity/generalEntity.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Meeting]),
        ZoomModule,
        GoogleModule,
        FileModule,
        GeneralEntityModule,
    ],
    controllers: [MeetingControllerPublic],
    providers: [MeetingService],
    // exports: [],
})
export class MeetingModule {}
