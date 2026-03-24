import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Purchase } from '../entity/purchase.entity.js';
import { DataSource, EntityManager, Repository } from 'typeorm';
import {
    type IVinylService,
    VINYL_SERVICE,
} from '../../vinyls/interface/service-interface/vinyl-service.interface.js';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { StripeService } from './stripe.service.js';
import type { CheckoutUserType } from '../type/checkout-user.type.js';
import { AppError } from '../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { StatusEnum } from '../entity/enum/purchase.enum.js';
import Stripe from 'stripe';
import {
    type EventPayloadType,
    PURCHASE_COMPLETE_EVENT,
} from '../discriber/type/event-payload.type.js';
import {
    type ILogsService,
    LOGS_SERVICE,
} from '../../logs/service-interface/logs.service.interface.js';
import { LogAction } from '../../logs/entity/enum/log-action.enum.js';

@Injectable()
export class PurchaseService {
    constructor(
        @InjectRepository(Purchase)
        private readonly purchaseRepository: Repository<Purchase>,
        @Inject(VINYL_SERVICE) private readonly vinylService: IVinylService,
        private readonly dataSource: DataSource,
        private readonly configService: ConfigService,
        private readonly eventEmitter: EventEmitter2,
        private readonly stripeService: StripeService,
        @Inject(LOGS_SERVICE) private readonly logsService: ILogsService
    ) {}

    async createCheckoutSession(user: CheckoutUserType, vinylId: string) {
        const vinyl = await this.vinylService.getByIdOrFail(vinylId);

        const successUrl = await this.configService.getOrThrow(
            'integrate.successUrl'
        );
        const cancelUrl = await this.configService.getOrThrow(
            'integrate.cancelUrl'
        );

        const purchase = await this.purchaseRepository.save({
            userId: user.id,
            vinylId: vinyl.id,
            amount: vinyl.price,
            status: StatusEnum.PENDING,
        });

        const session = await this.stripeService.createCheckoutSession({
            purchaseId: purchase.id,
            userId: user.id,
            userEmail: user.email,
            vinylId: vinyl.id,
            vinylName: vinyl.name,
            amount: vinyl.price,
            successUrl,
            cancelUrl,
        });

        if (!session.url) {
            throw new AppError(
                'Checkout session url not found',
                HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR
            );
        }
        await this.purchaseRepository.update(
            { id: purchase.id },
            { stripeSessionId: session.id }
        );

        await this.logsService.write({
            action: LogAction.CREATE,
            entityName: 'Purchase',
            entityId: purchase.id,
            userId: user.id,
        });

        return { url: session.url };
    }

    async handleWebhook(rawBody: Buffer, signature: string) {
        let event: Stripe.Event;

        try {
            event = this.stripeService.constructEvent(rawBody, signature);
        } catch {
            throw new AppError(
                'Invalid stripe signature',
                HTTP_STATUS_CODE.BAD_REQUEST
            );
        }
        if (event.type !== 'checkout.session.completed') {
            return;
        }

        const session = event.data.object;
        const purchaseId = session.metadata?.purchaseId;

        if (!purchaseId) {
            throw new AppError(
                'Purchase id is missing in metadata',
                HTTP_STATUS_CODE.BAD_REQUEST
            );
        }

        const purchase = await this.dataSource.transaction(
            async (manager: EntityManager) => {
                const repo = manager.getRepository(Purchase);

                const current = await repo
                    .createQueryBuilder('purchase')
                    .setLock('pessimistic_write')
                    .where('purchase.id = :id', { id: purchaseId })
                    .getOne();

                if (!current) {
                    throw new AppError(
                        'Purchase not found',
                        HTTP_STATUS_CODE.NOT_FOUND
                    );
                }

                if (current.status === StatusEnum.COMPLETED) {
                    return null;
                }

                current.status = StatusEnum.COMPLETED;

                return repo.save(current);
            }
        );

        if (!purchase) {
            return;
        }
        await this.logsService.write({
            action: LogAction.CREATE,
            entityName: 'Purchase',
            entityId: purchase.id,
            userId: purchase.userId,
        });

        const email = session.customer_email;
        if (!email) {
            return;
        }

        const payload: EventPayloadType = {
            email,
            vinylName: session.metadata?.vinylName ?? 'Vinyl',
            amount: purchase.amount,
        };

        this.eventEmitter.emit(PURCHASE_COMPLETE_EVENT, payload);
    }
}
