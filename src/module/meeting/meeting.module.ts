import { Meeting } from '@/entity/meeting.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeetingControllerPublic } from './meeting.controller';
import { MeetingCRUDByRoleService } from './service/meeting-crud-by-role.service';

@Module({
    imports: [TypeOrmModule.forFeature([Meeting])],
    controllers: [MeetingControllerPublic],
    providers: [MeetingCRUDByRoleService],
    // exports: [],
})
export class MeetingModule {}
