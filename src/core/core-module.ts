import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { UncaughtErrorFilter } from './exception-filters/uncaught-error.filter.js';
import { AppErrorFilter } from './exception-filters/app-error.filter.js';
import { EmailService } from './mailer/email.service.js';
import { AppLogger } from './logger/logger.js';
import { ValidationFilter } from './exception-filters/validation-error.filter.js';

@Module({
    providers: [
        EmailService,
        AppLogger,
        {
            provide: APP_FILTER,
            useClass: UncaughtErrorFilter,
        },
        {
            provide: APP_FILTER,
            useClass: ValidationFilter,
        },
        {
            provide: APP_FILTER,
            useClass: AppErrorFilter,
        },
    ],
    exports: [EmailService, AppLogger],
})
export class CoreModule {}
