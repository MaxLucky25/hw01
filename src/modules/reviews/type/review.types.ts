import type { ReviewInterface } from '../interface/review.interface.js';

export type CreateReviewType = Pick<ReviewInterface, 'score' | 'comment'>;
