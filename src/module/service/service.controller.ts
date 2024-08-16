import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { ServiceService } from './service.service';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';

@Controller('service')
export class ServiceController {
    constructor(private readonly serviceService: ServiceService) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('')
    async getServices(@CurrentUser() user: CurrentUserType) {
        return await this.serviceService.getServices(user);
    }

    async addTimeRange(user: CurrentUserType, body) {
        // console.log(body)
        const mentorId = user.mentorId;

        if (
            !this.serviceService.isValidTimeForTimeSlot(body.start) ||
            !this.serviceService.isValidTimeForTimeSlot(body.end)
        ) {
            throw new BadRequestException(
                'Operation failed! The start or end time must be on the hour or half past.'
            );
        }

        const startDateSet = this.serviceService.getStartDateSet(body.start, body.end);
        return await this.serviceService.addTimeSlot(
            mentorId,
            startDateSet,
            body.servicesAccepted
        );
    }

    // accept
    // times[]: {start, end} 1,3,5 {start 1, end 1} {start 3, end 3} {start 5, end5} -> addTimeRange
    //servicesAccepted

    @Post('addTimeRange')
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    async BatchCreate(@CurrentUser() user: CurrentUserType, @Body() body) {
        const { times, servicesAccepted } = body;
        const servicesMatch = await this.serviceService.isServicesMatch(
            user.mentorId,
            servicesAccepted
        );
        if (!servicesMatch) {
            throw new BadRequestException('The services are invalid.');
        }
        const results = [];
        for (const time of times) {
            const result = await this.addTimeRange(user, {
                start: time.start,
                end: time.end,
                servicesAccepted,
            });
            results.push(result);
        }

        return results;
    }

    async deleteTimeRange(user: CurrentUserType, body) {
        const mentorId = user.mentorId;
    
        if (
            !this.serviceService.isValidTimeForTimeSlot(body.start) ||
            !this.serviceService.isValidTimeForTimeSlot(body.end)
        ) {
            throw new BadRequestException(
                'Operation failed! The start or end time must be on the hour or half past.'
            );
        }
    
        return await this.serviceService.deleteTimeSlot(
            mentorId,
            body.start
        );
    }

    @Post('batchDelete')
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    async batchDelete(@CurrentUser() user: CurrentUserType, @Body() body) {
        const { times } = body;
        const results = [];
        
        for (const time of times) {
            const result = await this.deleteTimeRange(user, {
                start: time.start,
                end: time.end,
            });
            results.push(result);
        }

        return results;
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('removeTimeRange')
    async removeTimeRange(@CurrentUser() user: CurrentUserType, @Body() body) {
        const mentorId = user.mentorId;
        const startDateSet = this.serviceService.getStartDateSet(body.start, body.end);

        return await this.serviceService.deleteTimeSlot(mentorId, startDateSet);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('updateTimeRange')
    async updateTimeRange(@CurrentUser() user: CurrentUserType, @Body() body) {
        const mentorId = user.mentorId;
        const servicesMatch = await this.serviceService.isServicesMatch(
            mentorId,
            body.servicesAccepted
        );
        if (!servicesMatch) {
            throw new BadRequestException('The services are invalid.');
        }

        const startDateSet = this.serviceService.getStartDateSet(body.start, body.end);

        return await this.serviceService.updateTimeSlot(
            mentorId,
            startDateSet,
            body.servicesAccepted
        );
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('checkIfHasResumeRewrite')
    async checkIfHasResumeRewrite(
        @CurrentUser() user: CurrentUserType,
        @Body() body: { services: number[] }
    ) {
        return {
            ifHasResumeRewrite: await this.serviceService.checkIfHasResumeRewrite(
                body.services
            ),
        };
    }

    /**
     * Get the available services of a mentor. The service must be both available
     * and have at least one availabe set for all meetings for that service to be included
     * in the returned array.
     */
    @Get('availableServices/:mentorId')
    async getAvailableServices(@Param('mentorId', ParseIntPipe) mentorId: number) {
        const retVal = await this.serviceService.getAvailableServices(mentorId);
        return {
            data: retVal,
            meta: {
                totalItems: retVal.length,
            },
        };
    }
}
