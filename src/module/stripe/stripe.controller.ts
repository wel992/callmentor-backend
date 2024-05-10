import { Controller, Get, Post, Redirect, Req, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';
import { StripeService } from './stripe.service';
import { envConfigObj } from '@/config';

@Controller('stripe')
export class StripeController {
    constructor(private readonly stripeService: StripeService) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/callback')
    @Redirect()
    async AccountLinkCallBack(currentUser: CurrentUserType) {
        await this.stripeService.callbackAccountLink(currentUser);
        return {
            url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
        };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/accountLink')
    @Redirect()
    async AccountLinkRefresh(@CurrentUser() user: CurrentUserType) {
        //Your refresh_url should trigger a method on your server to call Account Links again,
        //with the same parameters, and redirect the user back into the Connect Onboarding flow to create a seamless experience.
        return {
            url: await this.stripeService.createStripeConnectAccountIfNotExist(user),
        };
    }

    /**
     * Redirect current user to the express dashboard. Throw bad request exception if the user is not a mentor
     * @param currentUser
     * @returns
     */
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/expressDashboard')
    @Redirect()
    async GetExpressDashboard(currentUser: CurrentUserType) {
        const stripeAccount = await this.stripeService.getStripeUserAccount(currentUser);
        return {
            url: await this.stripeService.generateOneTimeDashboardLoginLinkFromStripeId(
                stripeAccount.id
            ),
        };
    }
}
