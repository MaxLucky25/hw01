import { EntityManager } from 'typeorm';
import type { UpdateDataFromReview } from '../../type/update-data-from-review.js';

export const VINYL_SERVICE = Symbol('VINYL_SERVICE');

export interface IVinylService {
    saveVinyl(
        vinylId: string,
        payload: UpdateDataFromReview,
        manager: EntityManager
    ): Promise<void>;
}
