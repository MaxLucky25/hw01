import {
    Controller,
    Post,
    type RawBodyRequest,
    Req,
    Headers,
    UseGuards,
    Body,
    Get,
} from '@nestjs/common';
import { PurchaseService } from '../service/purchase.service.js';
import { AuthGuard } from '@nestjs/passport';
import type { ITypedCheckoutReq } from '../../../core/interface/typed-checkout.req.js';
import type { Request } from 'express';

@Controller('purchase')
export class PurchaseController {
    constructor(private readonly purchaseService: PurchaseService) {}

    @Post('checkout')
    @UseGuards(AuthGuard('jwt'))
    async checkout(
        @Req() req: ITypedCheckoutReq,
        @Body() body: { vinylId: string }
    ) {
        return this.purchaseService.createCheckoutSession(
            req.user,
            body.vinylId
        );
    }

    @Post('webhook')
    async handleWebhook(
        @Req() req: RawBodyRequest<Request>,
        @Headers('stripe-signature') signature: string
    ) {
        await this.purchaseService.handleWebhook(
            req.rawBody as Buffer,
            signature
        );
        return { received: true };
    }

    @Get('success')
    success(@Req() req: Request) {
        return {
            status: 'success',
            sessionId: req.query.session_id ?? null,
            message:
                'Redirect completed. Payment status is finalized by webhook.',
        };
    }

    @Get('cancel')
    cancel() {
        return {
            status: 'cancel',
            message: 'Payment canceled.',
        };
    }
}
