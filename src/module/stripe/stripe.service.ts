import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';
import { envConfigObj } from '@/config';
import Stripe from 'stripe';
import { InjectRepository } from '@nestjs/typeorm';
import { Mentor } from '@/entity/mentor.entity';
import { Repository, ReturnDocument } from 'typeorm';
import { CurrentUserType } from '@/decorators/currentUserType';
import { User } from '@/entity/user.entity';
import { MentorStatus } from '@/entity/mentorStatus.entity';

@Injectable()
export class StripeService {
    stripe: Stripe;
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(MentorStatus)
        private readonly mentorStatusRepo: Repository<MentorStatus>
    ) {
        this.stripe = new Stripe(envConfigObj().stripe.secret);
    }

    public async createSession(items) {
        return await this.stripe.checkout.sessions.create({
            ui_mode: 'embedded',
            line_items: items.map(i => ({
                price_data: {
                    currency: 'cad',
                    product_data: {
                        name: i.product_name,
                    },
                    unit_amount: i.amount,
                },
                quantity: 1,
            })),
            mode: 'payment',
            return_url: `${envConfigObj().general.frontendHost}/#/order-placed/{CHECKOUT_SESSION_ID}`,
        });
    }

    public async getSession(sessionId) {
        return await this.stripe.checkout.sessions.retrieve(sessionId);
    }

    //Shang: I don't know if this can be of use. How is a "customer" defined?
    //We need a Stripe Connect Account for each mentor to accept transfer.
    // a function to send money to customer
    // public async sendMoneyToCustomer(amount, customer) {
    //     return await this.stripe.transfers.create({
    //         amount,
    //         currency: 'cad',
    //         destination: customer,
    //     });
    // }

    /**
     * This method creates a connect account on Stripe. Should be done After a new mentor is registered.
     * Return the url link from Stripe for user on-boarding form.
     */
    public async createStripeConnectAccountIfNotExist(
        currentUser: CurrentUserType,
        returnLink = true
    ): Promise<string> {
        const mentorRec = await this.mentorRepo.findOne({
            where: { userId: currentUser.id },
        });
        //The user is not a mentor???
        if (!mentorRec) {
            throw new BadRequestException('The user is not a mentor.');
        }

        // if the user does not have a stripe account, create one
        if (!mentorRec.stripeId) {
            const createResult = await this.stripe.accounts.create({
                country: 'CA',
                type: 'express',
                email: currentUser.email,
                business_type: 'individual',
                capabilities: {
                    card_payments: {
                        requested: true,
                    },
                    transfers: {
                        requested: true,
                    },
                },
                // individual:{
                //     verification:{

                //     }
                // },
                business_profile: {
                    url: 'https://call-mentor.com',
                    product_description:
                        'Provide educational services such as resume review/rewrite, mock interview, etc. through Callmentor. ',
                    mcc: '8299',
                },
                settings: {
                    payouts: {
                        schedule: {
                            interval: 'monthly',
                            monthly_anchor: 20,
                            delay_days: 7
                        },
                    },
                },
            });
            //If account id is generated, write the record to the database
            if (!createResult.id) {
                throw new InternalServerErrorException(
                    'We encountered an error when trying to create the finance account.'
                );
            }
            mentorRec.stripeId = createResult.id;
            await this.mentorRepo.save(mentorRec);
        }

        //Next generate the onboard link for the user to setup proper infomation including
        //bank info.
        if (returnLink) {
            return await this.refreshAccountLink(currentUser);
        } else {
            return await this.createAccountSession(mentorRec.stripeId);
        }
    }

    private async createAccountSession(stripeId: string) {
        const session = await this.stripe.accountSessions.create({
            account: stripeId,
            components: {
                account_onboarding: {
                    enabled: true,
                    features: {
                        external_account_collection: true,
                    },
                },
                payouts_list: {
                    enabled: true,
                },
                payments: {
                    enabled: true,
                },
                balances: {
                    enabled: true,
                },
                account_management: {
                    enabled: true,
                },
            },
        });
        return session.client_secret;
    }

    public async getStripeUserAccount(currentUser: CurrentUserType) {
        const mentorRec = await this.mentorRepo.findOne({
            where: { userId: currentUser.id },
        });
        //The user is not a mentor???
        if (!mentorRec || !mentorRec.stripeId) {
            throw new BadRequestException('The user is not a mentor.');
        }
        return this.stripe.accounts.retrieve(mentorRec.stripeId);
    }

    public async getStripeUserAccountByStripeId(stripeId: string) {
        return this.stripe.accounts.retrieve(stripeId);
    }

    /**
     * Get Mentor's current stripe balance in cents
     * @param stripeId
     * @returns
     */
    public async getStripeBalance(stripeId: string) {
        const balance = await this.stripe.balance.retrieve({
            stripeAccount: stripeId,
        });
        return balance.available[0].amount;
    }

    /**
     * Get a new account link for the user, when the previous one expired or lost
     */
    public async refreshAccountLink(currentUser: CurrentUserType) {
        const mentorRec = await this.mentorRepo.findOne({
            where: { userId: currentUser.id },
        });
        //The user is not a mentor???
        if (!mentorRec || !mentorRec.stripeId) {
            throw new BadRequestException('The user is not a mentor.');
        }

        const accountLinkRes = await this.stripe.accountLinks.create({
            account: mentorRec.stripeId,
            type: 'account_onboarding',
            return_url: envConfigObj().general.frontendHost + '/#/mentor/stripe/callback',
            refresh_url: envConfigObj().general.frontendHost + '/#/mentor/stripe/refresh',
            collection_options: {
                fields: "currently_due"
            },
        });

        if (!accountLinkRes.url) {
            throw new InternalServerErrorException(
                'We encountered an error when trying to get the finance account onboarding link.'
            );
        }

        return accountLinkRes.url;
    }

    public async callbackAccountLink(currentUser: CurrentUserType): Promise<any> {
        //Stripe will issue a redirect back to this URL when the user completes the Connect Onboarding flow,
        //or clicks Save for later at any point in the flow.
        //It does not mean that all information has been collected,
        //or that there are no outstanding requirements on the account.
        //It only means the flow was entered and exited properly.
        //No state is passed with this URL.
        //After a user is redirected to your return_url,
        //check the state of the requirements attribute on their account.
        const stripeAccount = await this.getStripeUserAccount(currentUser);
        let passedOnBoarding = true;
        for (const property in stripeAccount.requirements) {
            if (
                stripeAccount.requirements[property] &&
                stripeAccount.requirements[property].length != 0
            ) {
                //Some requirements are not met yet. Need to continue the onboarding session using AccountLinkRefresh api.
                passedOnBoarding = false;
                break;
            }
        }
        if (passedOnBoarding) {
            //From now on this mentor can accept money transfer
            //Update mento registration status
            const mentorRec = await this.mentorRepo.findOne({
                where: { userId: currentUser.id },
            });
            //The user is not a mentor???
            if (!mentorRec || !mentorRec.stripeId) {
                throw new BadRequestException('The user is not a mentor.');
            }
            mentorRec.mentorStatus = await this.mentorStatusRepo.findOne({
                where: { name: 'Done' },
            });
            await this.mentorRepo.save(mentorRec);
            return {
                status: 'ok',
                reason: null,
            };
        } else {
            if (stripeAccount.requirements['errors'].length != 0) {
                return {
                    status: 'failed',
                    reason: 'error',
                };
            }

            if (stripeAccount.requirements['pending_verification'].length != 0) {
                return {
                    status: 'failed',
                    reason: 'pending',
                };
            }

            return {
                status: 'failed',
                reason: 'unknown',
            };
        }
    }

    /**
     * Transfer the money to mentor's stripe account. The money will not be deposited to the mentor.
     * @param amount
     * @param mentorId
     * @returns
     */
    public async sendMoneyToMentor(amount, mentorId) {
        const mentorRec = await this.mentorRepo.findOne({ where: { id: mentorId } });
        //The user is not a mentor???
        if (!mentorRec || !mentorRec.stripeId) {
            throw new BadRequestException('The user is not a mentor.');
        }
        console.log(amount);
        console.log(mentorRec.stripeId);
        const amountInCent = Math.round(amount * 100);
        return await this.stripe.transfers.create({
            amount: amountInCent,
            //Note that each Stripe account has a currency attribute that we can query.
            currency: 'cad',
            //The ID of a connected Stripe account
            destination: mentorRec.stripeId,
        });
    }

    /**
     * Send all available balance of a user to the bank account using payout option.
     * @param userId
     * @returns
     */
    public async sendAllPayoutToMentor(userId) {
        const mentorRec = await this.mentorRepo.findOne({ where: { userId: userId } });
        //The user is not a mentor???
        if (!mentorRec || !mentorRec.stripeId) {
            throw new BadRequestException('The user is not a mentor.');
        }

        const balance = await this.stripe.balance.retrieve({
            stripeAccount: mentorRec.stripeId,
        });
        const availableBalance = balance.available[0].amount;
        if (availableBalance > 0) {
            await this.stripe.payouts.create({
                amount: availableBalance,
                //Note that each Stripe account has a currency attribute that we can query.
                currency: 'cad',
                //The ID of a connected Stripe account
                destination: mentorRec.stripeId,
                description: 'Callmentor monthly payouts.',
            });
        }
        return;
    }

    /**
     * Generate a ont-time express dashboard login link for a given user id.
     * @param userId
     * @returns
     */
    public async generateOneTimeDashboardLoginLinkFromUserId(
        userId: number
    ): Promise<string> {
        const mentorRec = await this.mentorRepo.findOne({ where: { userId: userId } });
        //The user is not a mentor???
        if (!mentorRec || !mentorRec.stripeId) {
            throw new BadRequestException('The user is not a mentor.');
        }
        const accountLinkObj = await this.stripe.accounts.createLoginLink(
            mentorRec.stripeId
        );
        return accountLinkObj.url;
    }

    /**
     * Generate a ont-time express dashboard login link for a given Stripe account id.
     * @param userId
     * @returns
     */
    public async generateOneTimeDashboardLoginLinkFromStripeId(
        stripeId: string
    ): Promise<string> {
        const accountLinkObj = await this.stripe.accounts.createLoginLink(stripeId);
        return accountLinkObj.url;
    }

    /**
     * Untested. Create a refund with full amount back to the mentee, with the checkout seesion id attached.
     * @param sessionId
     */
    public async menteeRefund(sessionId: string, refundRatio: number = 1) {
        if (refundRatio > 1 || refundRatio <= 0) {
            throw new BadRequestException('Invalid refund ratio.');
        }
        const session = await this.stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['payment_intent.latest_charge'],
        });
        //Probably free session.
        if (session.amount_total == 0) {
            return;
        }
        const payment_intent = session.payment_intent as Stripe.PaymentIntent;
        if (!payment_intent) {
            return;
        }
        const charge = payment_intent?.latest_charge as Stripe.Charge;
        return this.stripe.refunds.create({
            amount: charge.amount * refundRatio,
            charge: charge.id,
            //payment_intent: payment_intent.id,
            reason: 'requested_by_customer',
        });
    }

    public async updateStripAccount(){
        const mentors = await this.mentorRepo.find();
        mentors.forEach(async mentor => {
            if(mentor.stripeId){
                await this.stripe.accounts.update(
                    mentor.stripeId, 
                    {
                        settings: {
                            payouts: {
                                schedule: {
                                    interval: 'monthly',
                                    monthly_anchor: 20,
                                    delay_days: 7
                                },
                            },
                        },
                    }
                );
            }
        });
    }
}
