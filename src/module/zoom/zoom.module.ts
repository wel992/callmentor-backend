import { Module } from '@nestjs/common';
import { ZoomMeetingService } from './zoomMeeting.service';

@Module({
    imports: [],
    controllers: [],
    providers: [ZoomMeetingService],
    exports: [ZoomMeetingService],
})
export class ZoomModule {}
