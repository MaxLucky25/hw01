import nodemailer from 'nodemailer';
import { HTTP_STATUS_CODE } from '../constants/status-code.constants.js';
import { AppError } from '../typed-error/app-error.js';
import { Injectable } from '@nestjs/common';
import { AppLogger } from '../logger/logger.js';
import { ConfigService } from '@nestjs/config';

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
                user: this.configService.get('app.emailUser'),
                pass: this.configService.get('app.emailPassword'),
            },
        });
    }

    async sendEmail(user: any): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: `'Trainer' <test@example.com>`,
                to: user.email,
                subject: `Hello ${user.firstName} ${user.lastName}`,
                text: `${user.firstName} your profile successfully updated!`,
            });

            this.logger.info('email sent successfully.');
        } catch {
            throw new AppError(
                'Email sent failed',
                HTTP_STATUS_CODE.BAD_REQUEST
            );
        }
    }
}
