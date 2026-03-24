export const PURCHASE_COMPLETE_EVENT = 'purchase.complete';

export type EventPayloadType = {
    email: string;
    vinylName: string;
    amount: number;
};
