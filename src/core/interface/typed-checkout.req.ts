import type { Request } from 'express';

export interface ITypedCheckoutReq extends Request {
    user: {
        id: string;
        email: string;
    };
}
