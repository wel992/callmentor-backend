import { Controller, Get, Post, Redirect, Req, UseGuards } from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { AuthGuard } from '@nestjs/passport';
import { StripeService } from './stripe.service';

@Controller('stripe')
export class StripeController {
    constructor(private readonly stripeService: StripeService) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/callback')
    async AccountLinkCallBack(currentUser: CurrentUserType) {
        //Stripe will issue a redirect back to this URL when the user completes the Connect Onboarding flow, 
        //or clicks Save for later at any point in the flow. 
        //It does not mean that all information has been collected, 
        //or that there are no outstanding requirements on the account. 
        //It only means the flow was entered and exited properly.
        //No state is passed with this URL. 
        //After a user is redirected to your return_url, 
        //check the state of the requirements attribute on their account. 
        const stripeAccount = await this.stripeService.getStripeUserAccount(currentUser);
        var passedOnBoarding = true;
        for (const property in stripeAccount.requirements){
            if(stripeAccount.requirements[property] && stripeAccount.requirements[property].length!=0){
                //Some requirements are not met yet. Need to continue the onboarding session using AccountLinkRefresh api.
                passedOnBoarding = false;
                break;
            }
        }
        
        if(passedOnBoarding){
            //From now on this mentor can accept money transfer
            //Update mento registration status??
        }
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/refresh')
    @Redirect()
    async AccountLinkRefresh(currentUser: CurrentUserType) {
        //Your refresh_url should trigger a method on your server to call Account Links again, 
        //with the same parameters, and redirect the user back into the Connect Onboarding flow to create a seamless experience.
        return {url: await this.stripeService.refreshAccountLink(currentUser)}; 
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
        return {url: await this.stripeService.generateOneTimeDashboardLoginLinkFromStripeId(stripeAccount.id)}; 
    }

}
