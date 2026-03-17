import type { Request } from 'express';

export interface ITypedRequest extends Request {
    user: { id: string };
}
