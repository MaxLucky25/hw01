import nodemailer from 'nodemailer';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { AppError } from '../../../core/typed-error/app-error.js';
import { Injectable } from '@nestjs/common';
import { AppLogger } from '../../../core/logger/logger.js';
import { ConfigService } from '@nestjs/config';
import type { EventPayloadType } from '../discriber/type/event-payload.type.js';

@Injectable()
export class EmailService {
    private transporter: nodemailer.Transporter;

    constructor(
        private readonly logger: AppLogger,
        private readonly configService: ConfigService
    ) {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get('integrate.emailUser'),
                pass: this.configService.get('integrate.emailPassword'),
            },
        });
    }

    async sendEmail(payload: EventPayloadType): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: `'Trainer' <test@example.com>`,
                to: payload.email,
                subject: `Payment successful`,
                text: `Hello dear customer, payment for "${payload.vinylName}" succeeded. Amount: $${payload.amount}.`,
            });

            this.logger.info('email sent successfully.');
        } catch (error) {
            this.logger.error(
                `Email send failed: ${error instanceof Error ? error.message : 'unknown error'}`
            );
            throw new AppError(
                'Email sent failed',
                HTTP_STATUS_CODE.BAD_REQUEST
            );
        }
    }
}
