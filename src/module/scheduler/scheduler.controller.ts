import { Controller, Get, Post, Redirect, Req, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';
import { envConfigObj } from '@/config';
import { SchedulerService } from './scheduler.service';

@Controller('scheduler')
export class SchedulerController {
    constructor(private readonly schedulerService: SchedulerService) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/reportScheduler')
    reportScheduler(){
        this.schedulerService.reportScheduler();
    }
}
