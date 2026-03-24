import type { VinylInterface } from '../interface/vinyl.interface.js';

export type CreateVinylType = Omit<
    VinylInterface,
    | 'id'
    | 'createdAt'
    | 'updatedAt'
    | 'averageScore'
    | 'firstReview'
    | 'firstReviewId'
>;

export type EditVinylType = Partial<
    Omit<
        VinylInterface,
        | 'id'
        | 'createdAt'
        | 'updatedAt'
        | 'averageScore'
        | 'firstReview'
        | 'firstReviewId'
    >
>;
