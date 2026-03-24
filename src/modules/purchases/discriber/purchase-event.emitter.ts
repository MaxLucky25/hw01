import { Injectable } from '@nestjs/common';
import { EmailService } from '../mailer/email.service.js';
import { OnEvent } from '@nestjs/event-emitter';
import {
    type EventPayloadType,
    PURCHASE_COMPLETE_EVENT,
} from './type/event-payload.type.js';

@Injectable()
export class PurchaseEventEmitter {
    constructor(private readonly emailService: EmailService) {}

    @OnEvent(PURCHASE_COMPLETE_EVENT, { async: true })
    async purchaseComplete(payload: EventPayloadType): Promise<void> {
        await this.emailService.sendEmail(payload);
    }
}
