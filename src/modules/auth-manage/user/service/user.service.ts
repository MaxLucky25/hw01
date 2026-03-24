import { Inject, Injectable } from '@nestjs/common';
import { AppError } from '../../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../../core/constants/status-code.constants.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entity/user.entity.js';
import { Repository } from 'typeorm';
import type { UserInterface } from '../interface/user.interface.js';
import type { UpdateUserType } from '../types/user.types.js';
import { ProfileMapToViewDto } from '../dto/profile/profile-view.dto.js';
import type { ProfileViewType } from '../types/profile/profile-view.type.js';
import type { LogsService } from '../../../logs/service/logs.service.js';
import { LOGS_SERVICE } from '../../../logs/service-interface/logs.service.interface.js';
import { LogAction } from '../../../logs/entity/enum/log-action.enum.js';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @Inject(LOGS_SERVICE) private readonly logsService: LogsService
    ) {}

    async findById(id: string): Promise<UserInterface | null> {
        return await this.userRepository.findOne({ where: { id } });
    }

    async profile(id: string): Promise<ProfileViewType> {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: {
                reviews: { vinyl: true },
                purchases: { vinyl: true },
            },
            order: {
                reviews: { createdAt: 'DESC' },
                purchases: { createdAt: 'DESC' },
            },
        });

        if (!user) {
            throw new AppError('User not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
        return ProfileMapToViewDto(user);
    }

    async updateProfile(id: string, dto: UpdateUserType): Promise<void> {
        const result = await this.userRepository.update(id, dto);
        if (result.affected === 0) {
            throw new AppError('Profile not found', HTTP_STATUS_CODE.NOT_FOUND);
        }

        await this.logsService.write({
            action: LogAction.UPDATE,
            entityName: 'User',
            entityId: id,
            userId: id,
        });
    }

    async deleteProfile(id: string): Promise<void> {
        const result = await this.userRepository.delete(id);
        if (result.affected === 0) {
            throw new AppError('Profile not found', HTTP_STATUS_CODE.NOT_FOUND);
        }

        await this.logsService.write({
            action: LogAction.DELETE,
            entityName: 'User',
            entityId: id,
            userId: id,
        });
    }
}
