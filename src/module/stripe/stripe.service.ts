import { Injectable } from '@nestjs/common';
import { envConfigObj } from '@/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
    stripe: Stripe;
    constructor() {
        this.stripe = new Stripe(envConfigObj().stripe.secret);
    }

    public async createSession(items) {
        const session = await this.stripe.checkout.sessions.create({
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
            return_url: `${envConfigObj().general.host}/return?session_id={CHECKOUT_SESSION_ID}`,
        });

        return { clientSecret: session.client_secret };
    }
}
