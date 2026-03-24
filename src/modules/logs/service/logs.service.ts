import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from '../entity/log.entity.js';
import type { LogsQueryDto } from '../dto/logs-query.dto.js';
import { PaginatedViewDto } from '../../../core/dto/paginated-view.dto.js';
import type { LogsParamType } from '../type/logs-param.type.js';
import type { ILogsService } from '../service-interface/logs.service.interface.js';

@Injectable()
export class LogsService implements ILogsService {
    constructor(
        @InjectRepository(Log)
        private readonly logsRepository: Repository<Log>
    ) {}

    async write(params: LogsParamType): Promise<void> {
        const log = this.logsRepository.create({
            action: params.action,
            entityId: params.entityId,
            entityName: params.entityName,
            userId: params.userId,
        });
        await this.logsRepository.save(log);
    }

    async getAll(query: LogsQueryDto) {
        const qb = this.logsRepository.createQueryBuilder('logs');
        if (query.action) {
            qb.andWhere('logs.action = :action', { action: query.action });
        }
        if (query.entityName) {
            qb.andWhere('LOWER(logs.entityName) LIKE :entityName', {
                entityName: `%${query.entityName.toLowerCase()}%`,
            });
        }
        qb.orderBy('logs.createdAt', 'DESC')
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
}
