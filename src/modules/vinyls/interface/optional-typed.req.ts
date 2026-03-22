import type { Request } from 'express';

export interface OptionalTypedReq extends Request {
    user?: { id: string };
}
