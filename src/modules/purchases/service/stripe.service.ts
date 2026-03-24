import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import type { CheckoutInputType } from '../type/checkout-input.type.js';

@Injectable()
export class StripeService {
    private readonly client: Stripe;
    private readonly webhookSecret: string;

    constructor(private readonly configService: ConfigService) {
        this.client = new Stripe(
            this.configService.getOrThrow<string>('integrate.stripeSecret')
        );
        this.webhookSecret = this.configService.getOrThrow<string>(
            'integrate.stripeWebhookSecret'
        );
    }

    async createCheckoutSession(input: CheckoutInputType) {
        return this.client.checkout.sessions.create({
            mode: 'payment',
            customer_email: input.userEmail,
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: input.vinylName,
                        },
                        unit_amount: Math.round(input.amount * 100),
                    },
                },
            ],
            metadata: {
                purchaseId: input.purchaseId,
                userId: input.userId,
                vinylId: input.vinylId,
                vinylName: input.vinylName,
            },
            success_url: input.successUrl,
            cancel_url: input.cancelUrl,
        });
    }

    constructEvent(rawBody: Buffer, signature: string): Stripe.Event {
        return this.client.webhooks.constructEvent(
            rawBody,
            signature,
            this.webhookSecret
        );
    }
}
