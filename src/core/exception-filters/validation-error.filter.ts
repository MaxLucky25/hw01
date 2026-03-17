import {
    type ArgumentsHost,
    BadRequestException,
    Catch,
    type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { AppLogger } from '../logger/logger.js';

type ExceptionResponse = {
    message: string | object;
};

@Catch(BadRequestException)
export class ValidationFilter implements ExceptionFilter {
    constructor(private readonly logger: AppLogger) {}
    catch(exception: BadRequestException, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const status = exception.getStatus();

        const exceptionResponse = exception.getResponse() as ExceptionResponse;

        const errorMessage = Array.isArray(exceptionResponse.message)
            ? exceptionResponse.message[0]
            : exceptionResponse.message;

        this.logger.error(`Status: ${status}, ${errorMessage}`);

        response.status(status).json({
            statusCode: status,
            message: errorMessage,
        });
    }
}
