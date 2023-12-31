import ApiDocumentation from '@/base/decorator/controller-with-api-response.decorator';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MeetingCRUDByRoleService } from './service/meeting-crud-by-role.service';
import {
    MeetingCURDByRoleArgDTO,
    MeetingWithMenteeInfoRetDTO,
    MeetingWithMentorInfoRetDTO,
} from './dto/meeting.dto';
import { Paginate, PaginateQuery, Paginated } from 'nestjs-paginate';
import { MeetingService } from './service/meeting.service';
import { Meeting } from '@/entity/meeting.entity';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Meeting APIs')
@Controller('meeting')
export class MeetingControllerPublic {
    constructor(
        private readonly meetingCRUDByRoleService: MeetingCRUDByRoleService,
        private readonly meetingService: MeetingService
    ) {}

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

    @UseGuards(AuthGuard('jwt'))
    @Get('')
    public async getAll(
        @CurrentUser() user: CurrentUserType,
        @Paginate() query: PaginateQuery
    ): Promise<Paginated<Meeting>> {
        if (user.mentorId) {
            query.filter['mentorId'] = `$eq:${user.mentorId}`;
        } else if (user.menteeId) {
            query.filter['menteeId'] = `$eq:${user.menteeId}`;
        }
        return await this.meetingService.getAll(query);
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/:id')
    public async getMeeting(
        @CurrentUser() user: CurrentUserType,
        @Param('id') id: number
    ): Promise<Meeting> {
        return await this.meetingService.getMeeting(id);
    }
}
