import { registerAs } from '@nestjs/config';
import Joi from 'joi';
import { AppError } from '../core/types/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../core/constants/status-code.constants.js';

export const AppConfig = registerAs('app', () => {
    const configs = {
        env: {
            value: process.env.NODE_ENV,
            joi: Joi.string()
                .valid('development', 'production', 'testing')
                .default('testing'),
        },
        port: {
            value: process.env.PORT,
            joi: Joi.number().default(8008),
        },
        jwtSecret: {
            value: process.env.JWT_SECRET,
            joi: Joi.string().default('Secret'),
        },
        jwtExpiresIn: {
            value: process.env.JWT_EXPIRES_IN,
            joi: Joi.string().default('1h'),
        },
        salt: {
            value: process.env.SALT,
            joi: Joi.number().default(10),
        },
        emailUser: {
            value: process.env.EMAIL_USER,
            joi: Joi.string().default('Email'),
        },
        emailPassword: {
            value: process.env.EMAIL_PASSWORD,
            joi: Joi.string().default('Password'),
        },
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
    };

    const values = {
        env: configs.env.value,
        port: configs.port.value,
        jwtSecret: configs.jwtSecret.value,
        jwtExpiresIn: configs.jwtExpiresIn.value,
        salt: configs.salt.value,
        emailUser: configs.emailUser.value,
        emailPassword: configs.emailPassword.value,
        googleId: configs.googleId.value,
        googleSecret: configs.googleSecret.value,
        callbackUrl: configs.callbackUrl.value,
    };

    const schema = Joi.object({
        env: configs.env.joi,
        port: configs.port.joi,
        jwtSecret: configs.jwtSecret.joi,
        jwtExpiresIn: configs.jwtExpiresIn.joi,
        salt: configs.salt.joi,
        emailUser: configs.emailUser.joi,
        emailPassword: configs.emailPassword.joi,
        googleId: configs.googleId.joi,
        googleSecret: configs.googleSecret.joi,
        callbackUrl: configs.callbackUrl.joi,
    });

    const { error, value } = schema.validate(values, {
        abortEarly: false,
        convert: true,
    });

    if (error) {
        throw new AppError(
            `App config validation error ${error.message}`,
            HTTP_STATUS_CODE.NOT_FOUND
        );
    }

    return value;
});
