import type { GoogleUserInterface } from '../../modules/auth-manage/auth/interface/google-user.interface.js';
import type { Request } from 'express';

export interface ITypedGoogleReq extends Request {
    user: GoogleUserInterface;
}
