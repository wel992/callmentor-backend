import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Paginate, PaginateQuery, Paginated } from 'nestjs-paginate';
import { MeetingService } from './service/meeting.service';
import { Meeting } from '@/entity/meeting.entity';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';

@Controller('meeting')
export class MeetingControllerPublic {
    constructor(private readonly meetingService: MeetingService) {}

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
