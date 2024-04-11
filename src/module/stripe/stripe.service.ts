import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { envConfigObj } from '@/config';
import Stripe from 'stripe';
import { InjectRepository } from '@nestjs/typeorm';
import { Mentor } from '@/entity/mentor.entity';
import { Repository, ReturnDocument } from 'typeorm';
import { CurrentUserType } from '@/decorators/currentUserType';

@Injectable()
export class StripeService {
    stripe: Stripe;
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
    ) 
    {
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
    public async createStripeConnectAccount(currentUser: CurrentUserType):Promise<string>{
        const mentorRec = await this.mentorRepo.findOne({where:{userId : currentUser.id}});
        //The user is not a mentor???
        if(!mentorRec){
            throw BadRequestException
        }
        const createResult = await this.stripe.accounts.create({
            country: 'CA',
            type: 'express',
            email: currentUser.email,
            business_type: 'individual',
            capabilities:{
                card_payments:{
                    requested:true
                },
                transfers:{
                    requested:true
                }
            }
        });
        //If account id is generated, write the record to the database
        if(!createResult.id){
            throw InternalServerErrorException;
        }
        mentorRec.stripeId = createResult.id;
        this.mentorRepo.save(mentorRec);

        //Next generate the onboard link for the user to setup proper infomation including
        //bank info.
        const accountLinkRes = await this.stripe.accountLinks.create({
            account: createResult.id,
            type: 'account_onboarding',
            return_url: 'http://localhost:3000/stripe/callback', //REMEMBER TO CHANGE IT!!!!!!!!
            refresh_url: 'http://localhost:3000/stripe/refresh', //REMEMBER TO CHANGE IT!!!!!!!!
        });

        if(!accountLinkRes.url){
            throw InternalServerErrorException;
        }

        return accountLinkRes.url;
    }

    public async getStripeUserAccount(currentUser: CurrentUserType){
        const mentorRec = await this.mentorRepo.findOne({where:{userId : currentUser.id}});
        //The user is not a mentor???
        if(!mentorRec || !mentorRec.stripeId){
            throw BadRequestException
        }
        return this.stripe.accounts.retrieve(mentorRec.stripeId)
    }

    /**
     * Get a new account link for the user, when the previous one expired or lost
     */ 
    public async refreshAccountLink(currentUser: CurrentUserType){
        const mentorRec = await this.mentorRepo.findOne({where:{userId : currentUser.id}});
        //The user is not a mentor???
        if(!mentorRec || !mentorRec.stripeId){
            throw BadRequestException
        }
        
        const accountLinkRes = await this.stripe.accountLinks.create({
            account: mentorRec.stripeId,
            type: 'account_onboarding',
            return_url: 'http://localhost:3000/stripe/callback', //REMEMBER TO CHANGE IT!!!!!!!!
            refresh_url: 'http://localhost:3000/stripe/refresh', //REMEMBER TO CHANGE IT!!!!!!!!
        });

        if(!accountLinkRes.url){
            throw InternalServerErrorException;
        }

        return accountLinkRes.url;
    }

    /**
     * Transfer the money to mentor's stripe account. The money will soon be deposited to the mentor.
     * This method is supposed to be called to all mentors once a month.
     * According to Strip's account info, the default payout frequency is daily, and the time delay is
     * 7 days. We can change it by updating account's settings/payouts/schedule attributes.
     * 
     * @param amount 
     * @param mentorId 
     * @returns 
     */
    public async sendMoneyToMentor(amount, userId) {
        const mentorRec = await this.mentorRepo.findOne({where:{userId : userId}});
        //The user is not a mentor???
        if(!mentorRec || !mentorRec.stripeId){
            throw BadRequestException
        }
        return await this.stripe.transfers.create({
            amount,
            //Note that each Stripe account has a currency attribute that we can query.
            currency: 'cad',
            //The ID of a connected Stripe account
            destination: mentorRec.stripeId,
        });
    }
}
