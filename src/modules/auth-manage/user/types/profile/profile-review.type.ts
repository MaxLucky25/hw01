import type { ProfileVinylType } from './profile-vinyl.type.js';

export type ProfileReviewType = {
    id: string;
    score: number;
    comment: string;
    createdAt: Date;
    vinyl: ProfileVinylType | null;
};
