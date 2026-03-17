import winston from 'winston';
import { Injectable, type LoggerService } from '@nestjs/common';

@Injectable()
export class AppLogger implements LoggerService {
    private readonly logger: winston.Logger;

    constructor() {
        this.logger = winston.createLogger({
            level: 'info',
            format: winston.format.combine(
                winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                winston.format.errors({ stack: true }),
                winston.format.printf(({ timestamp, level, message }) => {
                    return `${timestamp} ${level}: ${message}`;
                })
            ),
            transports: [
                new winston.transports.Console(),
                new winston.transports.File({ filename: 'logs/app.log' }),
                new winston.transports.File({
                    filename: 'logs/err.log',
                    level: 'error',
                }),
            ],
        });
    }
    info(message: string): void {
        this.logger.info(message);
    }

    log(message: string) {
        this.logger.info(message);
    }

    error(message: string) {
        this.logger.error(`${message}`);
    }

    warn(message: string) {
        this.logger.warn(message);
    }
}
