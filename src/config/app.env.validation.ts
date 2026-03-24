import { registerAs } from '@nestjs/config';
import Joi from 'joi';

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
    };

    const values = {
        env: configs.env.value,
        port: configs.port.value,
        jwtSecret: configs.jwtSecret.value,
        jwtExpiresIn: configs.jwtExpiresIn.value,
    };

    const schema = Joi.object({
        env: configs.env.joi,
        port: configs.port.joi,
        jwtSecret: configs.jwtSecret.joi,
        jwtExpiresIn: configs.jwtExpiresIn.joi,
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
