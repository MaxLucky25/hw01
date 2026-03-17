import { Injectable } from '@nestjs/common';
import { AppError } from '../../../../core/types/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../../core/constants/status-code.constants.js';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entity/user.entity.js';
import { Repository } from 'typeorm';
import type { UserInterface } from '../interface/user.interface.js';
import type { UpdateUserType } from '../types/user.types.js';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) {}

    async findById(id: string): Promise<UserInterface | null> {
        return await this.userRepository.findOne({ where: { id } });
    }

    async profile(id: string): Promise<UserInterface> {
        const user = await this.userRepository.findOne({ where: { id } });

        if (!user) {
            throw new AppError('User not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
        return user;
    }

    async updateProfile(id: string, dto: UpdateUserType): Promise<void> {
        const result = await this.userRepository.update({ id: id }, dto);
        if (result.affected === 0) {
            throw new AppError('Profile not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
    }

    async deleteProfile(id: string): Promise<void> {
        const result = await this.userRepository.delete(id);
        if (result.affected === 0) {
            throw new AppError('Profile not found', HTTP_STATUS_CODE.NOT_FOUND);
        }
    }
}
