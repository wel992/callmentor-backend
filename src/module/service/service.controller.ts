import { Controller, Get, UseGuards } from '@nestjs/common';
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
}
