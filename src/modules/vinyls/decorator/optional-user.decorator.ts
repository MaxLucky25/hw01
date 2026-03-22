import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { OptionalTypedReq } from '../interface/optional-typed.req.js';

export const IsAuthenticated = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): boolean => {
        const req = ctx.switchToHttp().getRequest<OptionalTypedReq>();
        return !!req.user?.id;
    }
);
