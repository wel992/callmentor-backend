import { BadRequestException, Controller, Get, Param, Post, Redirect, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';
import { envConfigObj } from '@/config';
import { SchedulerService } from '../scheduler/scheduler.service';

@Controller('schedulerOnDemand')

export class SchedulerOnDemandController {
    constructor(private readonly schedulerService: SchedulerService) {
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/run/:method')
    reportScheduler(
        @CurrentUser() user: CurrentUserType,
        @Param('method') method: string,
    ){
        if(!user.isSuperadmin){
            throw new UnauthorizedException();
        }
        switch(method){
            //First method is for testing. It does nothing but writting a line (Scheduler is running...) to the console.
            case "reportScheduler":
                this.schedulerService.reportScheduler();
                return "success";
            case "scanAndSendMeetingReminder":
                this.schedulerService.scanAndSendMeetingReminder();
                return "success";
            case "scanAndRejectMeetingReschedulingRequest":
                this.schedulerService.scanAndRejectMeetingReschedulingRequest();
                return "success";
            case "scanAndCancelOrderIfNotApproved":
                this.schedulerService.scanAndCancelOrderIfNotApproved();
                return "success";
            case "scanAndNotifyMentorOrder24HoursToApproveOrUpcoming":
                this.schedulerService.scanAndNotifyMentorOrder24HoursToApproveOrUpcoming();
                return "success";
            case "softDeleteOldTimeSlot":
                this.schedulerService.softDeleteOldTimeSlot();
                return "success";
            case "scanAndMarkOrderAsEnded":
                this.schedulerService.scanAndMarkOrderAsEnded();
                return "success";
            case "scanAndCancelUnpaidOrder":
                this.schedulerService.scanAndCancelUnpaidOrder();
                return "success";
            case "dailyTransferMoneyForMentor":
                this.schedulerService.dailyTransferMoneyForMentor();
                return "success";
            // case "monthlyPayoutsForMentor":
            //     this.schedulerService.monthlyPayoutsForMentor();
            //     return "success";
            case "scanAndCompleteMeeting":
                this.schedulerService.scanAndCompleteMeeting();
                return "success";
            default:
                throw new BadRequestException();
        }
        
    }
}
