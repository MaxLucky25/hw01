import {
    Controller,
    Post,
    type RawBodyRequest,
    Req,
    Headers,
    UseGuards,
    Body,
    Get,
    HttpCode,
} from '@nestjs/common';
import { PurchaseService } from '../service/purchase.service.js';
import { AuthGuard } from '@nestjs/passport';
import type { ITypedCheckoutReq } from '../../../core/interface/typed-checkout.req.js';
import type { Request } from 'express';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import {
    ApiBearerAuth,
    ApiExcludeEndpoint,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';

@ApiTags('Purchases')
@Controller('purchase')
export class PurchaseController {
    constructor(private readonly purchaseService: PurchaseService) {}

    @Post('checkout')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create Stripe checkout session' })
    @ApiResponse({
        status: 201,
        description: 'Checkout session created',
    })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.CREATED)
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
    @ApiExcludeEndpoint()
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
    @ApiOperation({ summary: 'Stripe success redirect endpoint' })
    @ApiResponse({ status: 200, description: 'Success redirect handled' })
    @HttpCode(HTTP_STATUS_CODE.OK)
    success(@Req() req: Request) {
        return {
            status: 'success',
            sessionId: req.query.session_id ?? null,
            message:
                'Redirect completed. Payment status is finalized by webhook.',
        };
    }

    @Get('cancel')
    @ApiOperation({ summary: 'Stripe cancel redirect endpoint' })
    @ApiResponse({ status: 200, description: 'Cancel redirect handled' })
    @HttpCode(HTTP_STATUS_CODE.OK)
    cancel() {
        return {
            status: 'cancel',
            message: 'Payment canceled.',
        };
    }
}
