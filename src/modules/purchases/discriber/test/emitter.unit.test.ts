import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PurchaseEventEmitter } from '../purchase-event.emitter.js';

describe('PurchaseEventEmitter unit tests', () => {
    it('Should call sendEmail on complete event', async () => {
        let calledWith: any = null;

        const emailServiceMock = {
            sendEmail: async (payload: any) => {
                calledWith = payload;
            },
        };

        const emitter = new PurchaseEventEmitter(emailServiceMock as any);

        const payload = {
            email: 'user@test.com',
            vinylName: 'Test Vinyl',
            amount: 100,
        };

        await emitter.purchaseComplete(payload);

        assert.deepEqual(calledWith, payload);
    });

    it('Return error from EmailService', async () => {
        const emailServiceMock = {
            sendEmail: async () => {
                throw new Error('send failed');
            },
        };

        const emitter = new PurchaseEventEmitter(emailServiceMock as any);

        await assert.rejects(
            emitter.purchaseComplete({
                email: 'buyer@test.com',
                vinylName: 'Test Vinyl',
                amount: 100,
            }),
            Error
        );
    });
});
