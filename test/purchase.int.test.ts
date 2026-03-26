import { after, before, beforeEach, describe, it } from 'node:test';
import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PurchaseService } from '../src/modules/purchases/service/purchase.service.js';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { Vinyl } from '../src/modules/vinyls/entity/vinyls.entity.js';
import type Stripe from 'stripe';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { LogsService } from '../src/modules/logs/service/logs.service.js';
import { StripeService } from '../src/modules/purchases/service/stripe.service.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import assert from 'node:assert/strict';
import { Purchase } from '../src/modules/purchases/entity/purchase.entity.js';
import { StatusEnum } from '../src/modules/purchases/entity/enum/purchase.enum.js';
import { AppError } from '../src/core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../src/core/constants/status-code.constants.js';

type CheckoutWebhookInput = {
    purchaseId: string;
    vinylName: string;
    email: string | null;
};

describe('PurchaseService integration tests', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let purchaseService: PurchaseService;

    let testUser: User;
    let testVinyl: Vinyl;

    let stripeCreateResult: { id: string; url: string | null };
    let stripeConstructError: Error | null;
    let stripeConstructEvent: Stripe.Event;

    const loggerMock = {
        info: () => {},
        log: () => {},
        error: () => {},
    };

    const logsServiceMock = {
        write: async () => {},
    };

    const stripeServiceMock = {
        createCheckoutSession: async () => stripeCreateResult,
        constructEvent: () => {
            if (stripeConstructError) {
                throw stripeConstructError;
            }
            return stripeConstructEvent;
        },
    };
    const eventEmitterMock = {
        emit: () => true,
        on: () => {},
        removeAllListeners: () => {},
    };

    const userData = {
        googleId: `11111`,
        email: `user@test.com`,
        firstName: 'John',
        lastName: 'Dory',
        avatar: null,
        birthday: null,
    };

    const vinylData = {
        price: 100,
        image: 'https://example.com/firs.jpg',
        name: 'First test vinyl',
        authorName: 'First Author',
        description: 'Some description for vinyl',
    };

    function checkoutCompletedEvent(input: CheckoutWebhookInput): Stripe.Event {
        return {
            type: 'checkout.session.completed',
            data: {
                object: {
                    id: 'cs_test_1',
                    metadata: {
                        purchaseId: input.purchaseId,
                        vinylName: input.vinylName,
                    },
                    customer_email: input.email,
                } as unknown as Stripe.Checkout.Session,
            },
        } as unknown as Stripe.Event;
    }

    function otherEvent(): Stripe.Event {
        return {
            type: 'customer.created',
            data: { object: {} },
        } as unknown as Stripe.Event;
    }

    before(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(AppLogger)
            .useValue(loggerMock)
            .overrideProvider(LogsService)
            .useValue(logsServiceMock)
            .overrideProvider(StripeService)
            .useValue(stripeServiceMock)
            .overrideProvider(EventEmitter2)
            .useValue(eventEmitterMock)
            .compile();

        app = moduleRef.createNestApplication();
        validationPipeSetup(app);
        await app.init();

        dataSource = app.get(DataSource);
        purchaseService = app.get(PurchaseService);

        const userRepo = dataSource.getRepository(User);
        const vinylRepo = dataSource.getRepository(Vinyl);

        testUser = await userRepo.save(userData);
        testVinyl = await vinylRepo.save(vinylData);
    });

    beforeEach(() => {
        stripeCreateResult = {
            id: '111',
            url: 'https://checkout.stripe.com/c/pay/1111',
        };

        stripeConstructError = null;
        stripeConstructEvent = checkoutCompletedEvent({
            purchaseId: '',
            vinylName: testVinyl.name,
            email: testUser.email,
        });
    });

    after(async () => {
        await dataSource.query('DELETE FROM purchases');
        await dataSource.query('DELETE FROM vinyls');
        await dataSource.query('DELETE FROM users');
        await app.close();
    });

    describe('createCheckoutSession testing', () => {
        it('Should create purchase, store stripeSessionId and return checkout url', async () => {
            const result = await purchaseService.createCheckoutSession(
                { id: testUser.id, email: testUser.email },
                testVinyl.id
            );

            assert.equal(result.url, stripeCreateResult.url);

            const purchase = await dataSource.getRepository(Purchase).findOne({
                where: { userId: testUser.id, vinylId: testVinyl.id },
                order: { createdAt: 'DESC' },
            });

            assert.ok(purchase);
            assert.equal(purchase.status, StatusEnum.PENDING);
            assert.equal(purchase.stripeSessionId, stripeCreateResult.id);
        });

        it('Should throw INTERNAL_SERVER_ERROR when stripe url is missing', async () => {
            stripeCreateResult = { id: '2222', url: null };

            await assert.rejects(
                async () =>
                    purchaseService.createCheckoutSession(
                        { id: testUser.id, email: testUser.email },
                        testVinyl.id
                    ),
                (err: unknown) =>
                    err instanceof AppError &&
                    err.statusCode === HTTP_STATUS_CODE.INTERNAL_SERVER_ERROR
            );

            const purchase = await dataSource.getRepository(Purchase).findOne({
                where: { userId: testUser.id, vinylId: testVinyl.id },
                order: { createdAt: 'DESC' },
            });

            assert.ok(purchase);
            assert.equal(purchase.status, StatusEnum.PENDING);
            assert.equal(purchase.stripeSessionId, null);
        });
    });

    describe('handleWebhook testing', () => {
        it('Should throw BAD_REQUEST for invalid stripe signature', async () => {
            stripeConstructError = new Error('invalid signature');

            await assert.rejects(
                async () =>
                    purchaseService.handleWebhook(Buffer.from('{}'), 'bad_sig'),
                (err: unknown) =>
                    err instanceof AppError &&
                    err.statusCode === HTTP_STATUS_CODE.BAD_REQUEST
            );
        });

        it('Should keep purchase state unchanged', async () => {
            const purchase = await dataSource.getRepository(Purchase).save({
                userId: testUser.id,
                vinylId: testVinyl.id,
                amount: testVinyl.price,
                status: StatusEnum.PENDING,
                stripeSessionId: '1111',
            });
            stripeConstructEvent = otherEvent();

            await purchaseService.handleWebhook(Buffer.from('{}'), 'sig_ok');

            const unchanged = await dataSource.getRepository(Purchase).findOne({
                where: { id: purchase.id },
            });

            assert.ok(unchanged);
            assert.equal(unchanged.status, StatusEnum.PENDING);
        });

        it('Should throw BAD_REQUEST when purchaseId is missing in metadata', async () => {
            stripeConstructEvent = checkoutCompletedEvent({
                purchaseId: '',
                vinylName: testVinyl.name,
                email: testUser.email,
            });

            await assert.rejects(
                async () =>
                    purchaseService.handleWebhook(Buffer.from('{}'), 'sig_ok'),
                (err: unknown) =>
                    err instanceof AppError &&
                    err.statusCode === HTTP_STATUS_CODE.BAD_REQUEST
            );
        });

        it('Should complete pending purchase', async () => {
            const purchase = await dataSource.getRepository(Purchase).save({
                userId: testUser.id,
                vinylId: testVinyl.id,
                amount: testVinyl.price,
                status: StatusEnum.PENDING,
                stripeSessionId: '1111',
            });

            stripeConstructEvent = checkoutCompletedEvent({
                purchaseId: purchase.id,
                vinylName: testVinyl.name,
                email: testUser.email,
            });

            await purchaseService.handleWebhook(Buffer.from('{}'), 'sig_ok');

            const updated = await dataSource.getRepository(Purchase).findOne({
                where: { id: purchase.id },
            });

            assert.ok(updated);
            assert.equal(updated.status, StatusEnum.COMPLETED);
        });

        it('Should be idempotent for already completed purchase', async () => {
            const purchase = await dataSource.getRepository(Purchase).save({
                userId: testUser.id,
                vinylId: testVinyl.id,
                amount: testVinyl.price,
                status: StatusEnum.COMPLETED,
                stripeSessionId: '1111',
            });

            stripeConstructEvent = checkoutCompletedEvent({
                purchaseId: purchase.id,
                vinylName: testVinyl.name,
                email: testUser.email,
            });

            await purchaseService.handleWebhook(Buffer.from('{}'), 'sig_ok');

            const unchanged = await dataSource.getRepository(Purchase).findOne({
                where: { id: purchase.id },
            });

            assert.ok(unchanged);
            assert.equal(unchanged.status, StatusEnum.COMPLETED);
        });
    });
});
