import {
    Body,
    Controller,
    ForbiddenException,
    Get,
    Param,
    Post,
    UseGuards,
} from '@nestjs/common';
import { mentorCRUDService } from './service/mentor-crud.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { ServiceService } from './service/service.service';
import { TimeslotService } from './service/timeslot.service';
import { CurrentUserType } from '@/decorators/currentUserType';
import { MentorStatusService } from './service/mentorStatus.service';

@Controller('mentors')
export class MentorControllerPublic {
    constructor(
        private readonly mentorInfoCRUDService: mentorCRUDService,

        private readonly serviceService: ServiceService,

        private readonly timeslotService: TimeslotService,

        private readonly mentorStatusService: MentorStatusService
    ) {}

    @Get('/statuses')
    async getMentorStatuses() {
        return await this.mentorStatusService.getMentorStatuses();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/self')
    async getMentorSelf(@CurrentUser() user: CurrentUserType) {
        return await this.mentorInfoCRUDService.getMentor(user.mentorId, true);
    }

    /**
     * Get Mentor By ID
     * @param id
     * @returns
     */
    @Get('/:id')
    async getMentor(@Param('id') id: number) {
        return await this.mentorInfoCRUDService.getMentor(id);
    }

    /**
     * Add a Mentor
     * @param body
     * @param user
     * @returns
     */
    @UseGuards(AuthGuard('jwt'))
    @Post('')
    public async save(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (body.userId !== user.id) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.mentorInfoCRUDService.saveMentor(user, body);
    }

    // ------------------------- Service Operation for Mentors ---------------------------

    @Get('/services/:id')
    async getServices(@Param('id') id: number) {
        return await this.serviceService.getServicesByMentorId(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/service')
    public async saveService(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (!user.mentorId || body.mentorId !== user.mentorId) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.serviceService.saveService(body);
    }

    // ------------------------- TimeSlot Operation for Mentors ---------------------------

    @Get('/timeslots/:id')
    async getTimeslots(@Param('id') id: number) {
        return await this.timeslotService.getTimeslotsByMentorId(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/timeslot')
    public async saveTimeslot(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (!user.mentorId || body.mentorId !== user.mentorId) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.timeslotService.saveTimeslot(body);
    }
}

export class MentorControllerPrivate {}
