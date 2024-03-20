import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { ZoomModule } from '../zoom/zoom.module';
import { GoogleModule } from '../google/google.module';
import { FileModule } from '../file/file.module';
import { GeneralEntityModule } from '../generalEntity/generalEntity.module';
import { Order } from '@/entity/order.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Meeting, Order]),
        ZoomModule,
        GoogleModule,
        FileModule,
        GeneralEntityModule,
    ],
    controllers: [MeetingControllerPublic],
    providers: [],
    // exports: [],
})
export class MeetingModule {}
