import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { EntityManager, Repository } from 'typeorm';
import { Vinyl } from '../entity/vinyls.entity.js';
import { PaginatedViewDto } from '../../../core/dto/paginated-view.dto.js';
import type { CreateVinylType, EditVinylType } from '../type/vinyl.type.js';
import { AppError } from '../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { VinylsQueryParams } from '../dto/vinyls-query-param.dto.js';
import { VinylSortBy } from '../dto/enum/vinyl-sort-by.enum.js';
import type { UpdateDataFromReview } from '../type/update-data-from-review.js';
import type { IVinylService } from '../interface/service-interface/vinyl-service.interface.js';
import {
    type ILogsService,
    LOGS_SERVICE,
} from '../../logs/service-interface/logs.service.interface.js';
import { LogAction } from '../../logs/entity/enum/log-action.enum.js';

@Injectable()
export class VinylService implements IVinylService {
    constructor(
        @InjectRepository(Vinyl)
        private readonly vinylRepository: Repository<Vinyl>,
        @Inject(LOGS_SERVICE) private readonly logsService: ILogsService
    ) {}

    async getByIdOrFail(id: string): Promise<Vinyl> {
        const vinyl = await this.vinylRepository.findOne({ where: { id: id } });
        if (!vinyl) {
            throw new AppError('Vinyl not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
        return vinyl;
    }

    async saveVinyl(
        vinylId: string,
        payload: UpdateDataFromReview,
        manager: EntityManager,
        userId: string
    ): Promise<void> {
        await manager.save(Vinyl, {
            id: vinylId,
            averageScore: payload.averageScore,
            firstReview: payload.firstReview,
        });

        await this.logsService.write({
            action: LogAction.UPDATE,
            entityName: 'Vinyls',
            entityId: vinylId,
            userId: userId,
        });
    }

    async getAllVinyls(isAuth: boolean, query: VinylsQueryParams) {
        const qb = this.vinylRepository.createQueryBuilder('vinyls');

        if (isAuth && query.searchNameTerm) {
            qb.andWhere(`LOWER (vinyls.name) LIKE :nameTerm`, {
                nameTerm: `%${query.searchNameTerm.toLowerCase()}%`,
            });
        }

        if (isAuth && query.searchAuthorTerm) {
            qb.andWhere(`LOWER (vinyls.authorName) LIKE :authorTerm`, {
                authorTerm: `%${query.searchAuthorTerm.toLowerCase()}%`,
            });
        }

        const orderByMap = {
            [VinylSortBy.Name]: 'vinyls.name',
            [VinylSortBy.Price]: 'vinyls.price',
            [VinylSortBy.AuthorName]: 'vinyls.authorName',
            [VinylSortBy.CreatedAt]: 'vinyls.createdAt',
        };
        const sortFields = orderByMap[query.sortBy];
        const direction = query.sortDirection.toUpperCase() as 'ASC' | 'DESC';
        qb.orderBy(sortFields, direction);

        qb.leftJoinAndSelect('vinyls.firstReview', 'firstReview')
            .skip(query.skip())
            .take(query.pageSize);

        const [items, totalCount] = await qb.getManyAndCount();

        return PaginatedViewDto.mapToView({
            page: query.pageNumber,
            size: query.pageSize,
            totalCount,
            items,
        });
    }

    async createVinyl(
        data: CreateVinylType,
        userId: string
    ): Promise<{ id: string }> {
        const newVinyl = this.vinylRepository.create({
            price: data.price,
            image: data.image,
            name: data.name,
            authorName: data.authorName,
            description: data.description,
        });

        const saved = await this.vinylRepository.save(newVinyl);

        await this.logsService.write({
            action: LogAction.CREATE,
            entityName: 'Vinyls',
            entityId: saved.id,
            userId: userId,
        });

        return { id: saved.id };
    }

    async editVinyl(
        id: string,
        data: EditVinylType,
        userId: string
    ): Promise<void> {
        const result = await this.vinylRepository.update({ id }, data);
        if (result.affected === 0) {
            throw new AppError('Vinyl not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
        await this.logsService.write({
            action: LogAction.UPDATE,
            entityName: 'Vinyls',
            entityId: id,
            userId: userId,
        });
    }

    async deleteVinyl(id: string, userId: string): Promise<void> {
        const result = await this.vinylRepository.delete(id);
        if (result.affected === 0) {
            throw new AppError('Vinyl not found', HTTP_STATUS_CODE.NOT_FOUND);
        }

        await this.logsService.write({
            action: LogAction.DELETE,
            entityName: 'Vinyls',
            entityId: id,
            userId: userId,
        });
    }
}
