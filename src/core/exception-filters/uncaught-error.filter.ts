import {
    type ExceptionFilter,
    Catch,
    type ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AppLogger } from '../logger/logger.js';

@Catch()
export class UncaughtErrorFilter implements ExceptionFilter {
    constructor(
        private readonly httpAdapterHost: HttpAdapterHost,
        private readonly logger: AppLogger
    ) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        const { httpAdapter } = this.httpAdapterHost;
        const ctx = host.switchToHttp();

        const httpStatus =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const message =
            exception instanceof Error
                ? exception.message
                : 'Internal server error';

        const responseBody = {
            statusCode: httpStatus,
            message,
        };

        this.logger.error(
            `Status: ${responseBody.statusCode}, ${responseBody.message}`
        );

        httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
    }
}
