import { registerAs } from '@nestjs/config';
import Joi from 'joi';

export const IntegrateEnvConfig = registerAs('integrate', () => {
    const configs = {
        googleId: {
            value: process.env.GOOGLE_ID,
            joi: Joi.string().default('ID'),
        },
        googleSecret: {
            value: process.env.GOOGLE_SECRET,
            joi: Joi.string().default('Secret'),
        },
        callbackUrl: {
            value: process.env.CALLBACK_URL,
            joi: Joi.string().default('http://localhost:3000'),
        },
        stripeSecret: {
            value: process.env.STRIPE_SECRET_KEY,
            joi: Joi.string().default('Secret'),
        },
        stripeWebhookSecret: {
            value: process.env.STRIPE_WEBHOOK_SECRET,
            joi: Joi.string().default('Secret'),
        },
        emailUser: {
            value: process.env.EMAIL_USER,
            joi: Joi.string().default('Email'),
        },
        emailPassword: {
            value: process.env.EMAIL_PASS,
            joi: Joi.string().default('Password'),
        },
        successUrl: {
            value: process.env.STRIPE_SUCCESS_URL,
            joi: Joi.string().default('SuccessUrl'),
        },
        cancelUrl: {
            value: process.env.STRIPE_CANCEL_URL,
            joi: Joi.string().default('CancelUrl'),
        },
    };

    const values = {
        googleId: configs.googleId.value,
        googleSecret: configs.googleSecret.value,
        callbackUrl: configs.callbackUrl.value,
        stripeSecret: configs.stripeSecret.value,
        stripeWebhookSecret: configs.stripeWebhookSecret.value,
        emailUser: configs.emailUser.value,
        emailPassword: configs.emailPassword.value,
        successUrl: configs.successUrl.value,
        cancelUrl: configs.cancelUrl.value,
    };

    const schema = Joi.object({
        googleId: configs.googleId.joi,
        googleSecret: configs.googleSecret.joi,
        callbackUrl: configs.callbackUrl.joi,
        stripeSecret: configs.stripeSecret.joi,
        stripeWebhookSecret: configs.stripeWebhookSecret.joi,
        emailUser: configs.emailUser.joi,
        emailPassword: configs.emailPassword.joi,
        successUrl: configs.successUrl.joi,
        cancelUrl: configs.cancelUrl.joi,
    });

    const { error, value } = schema.validate(values, {
        abortEarly: false,
        convert: true,
    });

    if (error) {
        throw new Error(`App config validation error ${error.message}`);
    }

    return value;
});
