import ApiDocumentation from '@/base/decorator/controller-with-api-response.decorator';
import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MeetingCRUDByRoleService } from './service/meeting-crud-by-role.service';
import {
    MeetingCURDByRoleArgDTO,
    MeetingWithMenteeInfoRetDTO,
    MeetingWithMentorInfoRetDTO,
} from './dto/meeting.dto';

@ApiTags('Meeting APIs')
@Controller('meeting')
export class MeetingControllerPublic {
    constructor(private readonly meetingCRUDByRoleService: MeetingCRUDByRoleService) {}

    @ApiDocumentation({
        summary: 'Get Meetings By Mentee Ids',
        // description: 'Get Meetings By Mentee Ids',
        queries: [{ name: 'id', description: 'mentee ids', required: true }],
        responseModel: MeetingWithMenteeInfoRetDTO,
        isResponseModelArray: true,
    })
    @Get('/mentee')
    async getMeetingsByMenteeIds(
        @Query()
        meetingCURDByRoleArgs: MeetingCURDByRoleArgDTO
    ) {
        return await this.meetingCRUDByRoleService.getMeetingsByMenteeIds(
            meetingCURDByRoleArgs
        );
    }

    @ApiDocumentation({
        summary: 'Get Meetings By Mentor Ids',
        // description: 'Usually used on cards',
        queries: [{ name: 'id', description: 'mentor ids', required: true }],
        responseModel: MeetingWithMentorInfoRetDTO,
        isResponseModelArray: true,
    })
    @Get('/mentor')
    async getMeetingsByMentorIds(
        @Query()
        meetingCURDByRoleArgs: MeetingCURDByRoleArgDTO
    ) {
        return await this.meetingCRUDByRoleService.getMeetingsByMentorIds(
            meetingCURDByRoleArgs
        );
    }
}
