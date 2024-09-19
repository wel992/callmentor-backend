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
    @Get('/check')
    async AccountLinkCheck(@CurrentUser() currentUser: CurrentUserType) {
        const finishedOnboarding =
            await this.stripeService.callbackAccountLink(currentUser);
        let retryCounter = 0;
        // let onboardingRefreshUrl = '';
        if (finishedOnboarding.status == 'ok') {
            return {
                url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
            };
        } else {
            switch (finishedOnboarding.reason) {
                case 'pending':
                    //Retry 6 times with 10 seconds interval if is under pending
                    while (retryCounter < 6) {
                        const retryConnectStatus =
                            await this.stripeService.callbackAccountLink(currentUser);
                        //If pending has ended, finished
                        if (retryConnectStatus.status == 'ok') {
                            return {
                                url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
                            };
                        } else {
                            //If pending still, add 1 to counter
                            if (retryConnectStatus.reason == 'pending') {
                                retryCounter = retryCounter + 1;
                            }
                            //If something else happens, return onboarding link.
                            else {
                                // const onboardingRefreshUrl = (
                                //     await this.AccountLinkRefresh(currentUser)
                                // ).url;
                                // return {
                                //     url: onboardingRefreshUrl,
                                // };
                                return {
                                    url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
                                };
                            }
                        }
                        //Sleep 10 seconds
                        await this.sleep(10000);
                    }
                    // if still pending in 60 seconds, return onboarding link.
                    // onboardingRefreshUrl = (await this.AccountLinkRefresh(currentUser))
                    //     .url;
                    // return {
                    //     url: onboardingRefreshUrl,
                    // };
                    return {
                        url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
                    };
                default:
                    // Otherwise, return onboarding link.
                    // onboardingRefreshUrl = (await this.AccountLinkRefresh(currentUser))
                    //     .url;
                    // return {
                    //     url: onboardingRefreshUrl,
                    // };
                    return {
                        url: `${envConfigObj().general.frontendHost}/#/mentor/review`,
                    };
            }
        }
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/refresh')
    async AccountLinkRefresh(@CurrentUser() user: CurrentUserType) {
        return {
            url: await this.stripeService.refreshAccountLink(user),
        };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/accountLink')
    async getAccountLink(@CurrentUser() user: CurrentUserType) {
        //Your refresh_url should trigger a method on your server to call Account Links again,
        //with the same parameters, and redirect the user back into the Connect Onboarding flow to create a seamless experience.
        return {
            url: await this.stripeService.createStripeConnectAccountIfNotExist(user),
        };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/accountSession')
    async getAccountSession(@CurrentUser() user: CurrentUserType) {
        return {
            clientSecret: await this.stripeService.createStripeConnectAccountIfNotExist(
                user,
                false
            ),
        };
    }

    /**
     * Redirect current user to the express dashboard. Throw bad request exception if the user is not a mentor
     * @param currentUser
     * @returns
     */
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/expressDashboard')
    async GetExpressDashboard(@CurrentUser() user: CurrentUserType) {
        const stripeAccount = await this.stripeService.getStripeUserAccount(user);
        return {
            url: await this.stripeService.generateOneTimeDashboardLoginLinkFromStripeId(
                stripeAccount.id
            ),
        };
    }

    /**
     * Return mentor balance in cents. Exception if requested from a mentee.
     * @param user
     * @returns
     */
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/balance')
    async GetBalance(@CurrentUser() user: CurrentUserType) {
        const stripeAccount = await this.stripeService.getStripeUserAccount(user);
        return await this.stripeService.getStripeBalance(stripeAccount.id);
    }

    sleep(ms) {
        return new Promise(resolve => {
            setTimeout(resolve, ms);
        });
    }

    // @Get('/UpdateStripeUsersPayout')
    // async UpdateStripeUsersPayout(){
    //     await this.stripeService.updateStripAccount();
    // }
}
