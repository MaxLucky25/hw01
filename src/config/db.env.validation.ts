import { registerAs } from '@nestjs/config';
import Joi from 'joi';
import { HTTP_STATUS_CODE } from '../core/constants/status-code.constants.js';
import { AppError } from '../core/typed-error/app-error.js';

export function getDbEnv() {
    const configs = {
        host: {
            value: process.env.DB_HOST,
            joi: Joi.string().default('localhost'),
        },
        port: {
            value: process.env.DB_PORT,
            joi: Joi.number().default(3306),
        },
        username: {
            value: process.env.DB_USERNAME,
            joi: Joi.string().default('root'),
        },
        password: {
            value: process.env.DB_PASSWORD,
            joi: Joi.string().default(''),
        },
        database: {
            value: process.env.DB_DATABASE,
            joi: Joi.string().default('default'),
        },
    };

    const values = {
        host: configs.host.value,
        port: configs.port.value,
        username: configs.username.value,
        password: configs.password.value,
        database: configs.database.value,
    };

    const schema = Joi.object({
        host: configs.host.joi,
        port: configs.port.joi,
        username: configs.username.joi,
        password: configs.password.joi,
        database: configs.database.joi,
    });

    const { error, value } = schema.validate(values, {
        abortEarly: false,
        convert: true,
    });

    if (error) {
        throw new AppError(
            `db config validation error ${error.message}`,
            HTTP_STATUS_CODE.NOT_FOUND
        );
    }

    return value;
}
export const DbConfig = registerAs('db', () => getDbEnv());
