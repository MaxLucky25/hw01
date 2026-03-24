import type { ProfileReviewType } from './profile-review.type.js';
import type { ProfilePurchaseType } from './profile-purchase.type.js';

export type ProfileViewType = {
    id: string;
    firstName: string | null;
    lastName: string | null;
    birthday: string | null;
    avatar: string | null;
    email: string;
    reviews: ProfileReviewType[];
    purchases: ProfilePurchaseType[];
};
