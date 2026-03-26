import { Inject, Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Review } from '../entity/review.entity.js';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import type { CreateReviewType } from '../type/review.types.js';
import { AppError } from '../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { BaseQueryParam } from '../../../core/dto/base-query.dto.js';
import { PaginatedViewDto } from '../../../core/dto/paginated-view.dto.js';
import {
    type IVinylService,
    VINYL_SERVICE,
} from '../../vinyls/interface/service-interface/vinyl-service.interface.js';
import {
    type ILogsService,
    LOGS_SERVICE,
} from '../../logs/service-interface/logs.service.interface.js';
import { LogAction } from '../../logs/entity/enum/log-action.enum.js';

@Injectable()
export class ReviewService {
    constructor(
        @InjectRepository(Review)
        private readonly reviewRepository: Repository<Review>,
        @Inject(VINYL_SERVICE)
        private readonly vinylService: IVinylService,
        @InjectDataSource()
        private readonly dataSource: DataSource,
        @Inject(LOGS_SERVICE) private readonly logsService: ILogsService
    ) {}

    async createReview(
        userId: string,
        vinylId: string,
        data: CreateReviewType
    ) {
        if (!userId) {
            throw new AppError(
                'User does not found',
                HTTP_STATUS_CODE.NOT_FOUND
            );
        }
        if (!vinylId) {
            throw new AppError(
                'Vinyl records does not found',
                HTTP_STATUS_CODE.NOT_FOUND
            );
        }

        const review = this.reviewRepository.create({
            userId: userId,
            vinylId: vinylId,
            score: data.score,
            comment: data.comment,
        });

        await this.dataSource.transaction(async (manager) => {
            await this.vinylService.getByIdOrFail(vinylId);
            await manager.save(Review, review);
            const payload = await this.getPayloadForVinyls(manager, vinylId);
            await this.vinylService.saveVinyl(
                vinylId,
                payload,
                manager,
                userId
            );
        });

        await this.logsService.write({
            action: LogAction.CREATE,
            entityName: 'Review',
            entityId: review.id,
            userId: userId,
        });

        return { id: review.id };
    }

    async deleteReview(id: string, userId: string) {
        const review = await this.reviewRepository.findOne({ where: { id } });
        if (!review) {
            throw new AppError('Review not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
        const vinylId = review.vinylId;

        await this.dataSource.transaction(async (manager) => {
            await manager.delete(Review, id);
            const payload = await this.getPayloadForVinyls(manager, vinylId);
            await this.vinylService.saveVinyl(
                vinylId,
                payload,
                manager,
                userId
            );
        });

        await this.logsService.write({
            action: LogAction.DELETE,
            entityName: 'Review',
            entityId: review.id,
            userId: userId,
        });
    }

    async getAllReviewForVinyl(vinylId: string, query: BaseQueryParam) {
        const [items, totalCount] = await this.reviewRepository
            .createQueryBuilder('review')
            .where('review.vinylId = :vinylId', { vinylId: vinylId })
            .orderBy('review.createdAt', 'DESC')
            .skip(query.skip())
            .take(query.pageSize)
            .getManyAndCount();

        return PaginatedViewDto.mapToView({
            page: query.pageNumber,
            size: query.pageSize,
            totalCount,
            items,
        });
    }

    private async getPayloadForVinyls(manager: EntityManager, vinylId: string) {
        const reviewRepo = manager.getRepository(Review);

        const rawAvg = await reviewRepo
            .createQueryBuilder('review')
            .select('AVG(review.score)', 'avg')
            .where('review.vinylId = :vinylId', { vinylId })
            .getRawOne();

        const review = await reviewRepo.findOne({
            where: { vinylId },
            order: { createdAt: 'ASC', id: 'ASC' },
        });

        const averageScore = Number(rawAvg?.avg ?? 0) || 0;
        const firstReview = review ? { id: review.id } : null;

        return { averageScore, firstReview };
    }
}
