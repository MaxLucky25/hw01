import type { StatusEnum } from '../../../../purchases/entity/enum/purchase.enum.js';
import type { ProfileVinylType } from './profile-vinyl.type.js';

export type ProfilePurchaseType = {
    id: string;
    amount: number;
    status: StatusEnum;
    createdAt: Date;
    vinyl: ProfileVinylType | null;
};
