import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../user/entity/user.entity.js';
import type { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AppError } from '../../../../core/types/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../../core/constants/status-code.constants.js';
import { UserRole } from '../../user/entity/enum/user-role.enum.js';
import jwt from 'jsonwebtoken';
import type { GoogleUserInterface } from '../interface/google-user.interface.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly configService: ConfigService
    ) {}

    async loginByGoogle(googleUser: GoogleUserInterface) {
        if (!googleUser.email) {
            throw new AppError(
                'Google account has no email',
                HTTP_STATUS_CODE.BAD_REQUEST
            );
        }

        let user = await this.userRepository.findOne({
            where: { googleId: googleUser.id },
        });

        if (!user) {
            user = this.userRepository.create({
                googleId: googleUser.id,
                firstName: googleUser.firstName ?? null,
                lastName: googleUser.lastName ?? null,
                avatar: googleUser.avatar ?? null,
                email: googleUser.email,
                role: UserRole.USER,
            });
        }

        await this.userRepository.save(user);

        const payload = { sub: user.id, role: user.role, serial: user.serial };
        const jwtSecret = this.configService.get('app.jwtSecret');
        const expiresIn = this.configService.get('app.jwtExpiresIn');

        return jwt.sign(payload, jwtSecret, { expiresIn: expiresIn });
    }

    async logout(userId: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new AppError('User not found', HTTP_STATUS_CODE.NOT_FOUND);
        }

        user.serial += 1;
        await this.userRepository.save(user);
    }
}
