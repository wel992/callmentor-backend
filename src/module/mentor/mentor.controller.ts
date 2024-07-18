import {
    Controller,
    ForbiddenException,
    Get,
    Param,
    ParseIntPipe,
    UseGuards,
} from '@nestjs/common';
import { MentorService } from './mentor.service';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { LoggedInGuard } from '@/guards/loggedIn.guard';

@Controller('mentor')
export class MentorController {
    constructor(
        private readonly mentorService: MentorService
        //
    ) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/updateMentorStatus/:mentorId/:statusName')
    async getPaymentSessionSecret(
        @CurrentUser() user: CurrentUserType,
        @Param('mentorId', ParseIntPipe) mentorId: number,
        @Param('statusName') statusName: string
    ) {
        if (
            !user.isSuperadmin &&
            (user.mentorId !== mentorId ||
                !['Reviewing', 'Connecting Payout', 'Adding Availability'].includes(
                    statusName
                ))
        ) {
            throw new ForbiddenException(
                'You are not allowed to update this mentor to this status'
            );
        }
        return await this.mentorService.updateMentorStatus(mentorId, statusName);
    }
}
