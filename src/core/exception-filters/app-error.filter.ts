import { AppError } from '../types/typed-error/app-error.js';
import {
    type ArgumentsHost,
    Catch,
    type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { AppLogger } from '../logger/logger.js';

@Catch(AppError)
export class AppErrorFilter implements ExceptionFilter {
    constructor(private readonly logger: AppLogger) {}
    catch(exception: AppError, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();

        const status = exception.statusCode;

        this.logger.error(`Status: ${status}, ${exception.message}`);

        res.status(status).json({
            statusCode: status,
            message: exception.message,
        });
    }
}
