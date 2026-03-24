import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Purchase } from './entity/purchase.entity.js';
import { CoreModule } from '../../core/core-module.js';
import { VinylModule } from '../vinyls/vinyl.module.js';
import { PurchaseController } from './controller/purchase.controller.js';
import { StripeService } from './service/stripe.service.js';
import { PurchaseService } from './service/purchase.service.js';
import { EmailService } from './mailer/email.service.js';
import { PurchaseEventEmitter } from './discriber/purchase-event.emitter.js';
import { LogsModule } from '../logs/logs.module.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([Purchase]),
        CoreModule,
        VinylModule,
        LogsModule,
    ],
    controllers: [PurchaseController],
    providers: [
        PurchaseService,
        StripeService,
        EmailService,
        PurchaseEventEmitter,
    ],
})
export class PurchaseModule {}
