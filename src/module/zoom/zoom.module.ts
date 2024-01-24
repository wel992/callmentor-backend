import { Module } from '@nestjs/common';
import { ZoomMeetingService } from './zoomMeeting.service';
import { ZoomMeeting } from '@/entity/zoomMeeting.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([ZoomMeeting])],
    controllers: [],
    providers: [ZoomMeetingService],
    exports: [ZoomMeetingService],
})
export class ZoomModule {}
