import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Post,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { ServiceService } from './service.service';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';
import moment from 'moment';

@Controller('service')
export class ServiceController {
    constructor(private readonly serviceService: ServiceService) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('')
    async getServices(@CurrentUser() user: CurrentUserType) {
        return await this.serviceService.getServices(user);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('addTimeRange')
    async addTimeRange(@CurrentUser() user: CurrentUserType, @Body() body) {
        const mentorId = user.mentorId;
        const servicesMatch = await this.serviceService.isServicesMatch(
            mentorId,
            body.servicesAccepted
        );
        if (!servicesMatch) {
            throw new UnauthorizedException("The services are invalid.");
        }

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
            throw new UnauthorizedException("The services are invalid.");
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
}
