import {
    Controller,
    ForbiddenException,
    Get,
    Param,
    ParseIntPipe,
    Res,
    UseGuards,
    Req,
} from '@nestjs/common';
import { MentorService } from './mentor.service';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { Request, Response } from 'express';
import { envConfigObj } from '@/config';

@Controller('mentor')
export class MentorController {
    constructor(
        private readonly mentorService: MentorService
        //
    ) {}

    @Get('/profile/:mentorId')
    async mentorProfile(
        @Req() req: Request,
        @Res() res: Response,
        @Param('mentorId', ParseIntPipe) mentorId: number
    ) {
        const userAgent = req.headers['user-agent'] || '';
        const origin = req.headers.origin || '';
        const mentor = await this.mentorService.getMentorProfile(mentorId);
        const mentorName = `${mentor.user.firstName} ${mentor.user.lastName}`;
        const checkIfFromLinkedin =
            origin.includes('https://www.linkedin.com') ||
            userAgent.includes('LinkedInBot') ||
            userAgent.includes('https://www.linkedin.com') ||
            userAgent.includes('Bot');
        if (checkIfFromLinkedin) {
            // send from linkedin
            return res.render('mentor-profile', {
                mentorName,
                description: mentor.description,
                imgUrl: `${envConfigObj().general.host}/file/azure/${mentor.user.avatarId}`,
                url: `${envConfigObj().general.host}/mentor/profile/${mentorId}`,
            });
        } else {
            return res.redirect(
                `${envConfigObj().general.frontendHost}/#/mentor-profile/${mentorId}/${mentorName.toLowerCase().replaceAll(' ', '-')}`
            );
        }
    }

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
                !['Reviewing', 'Linking Payout', 'Adding Availability'].includes(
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
