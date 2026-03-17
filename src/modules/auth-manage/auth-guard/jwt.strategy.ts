import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AppError } from '../../../core/types/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { UserService } from '../user/services/user.service.js';
import type { JwtPayload } from './interface/jwt-payload.interface.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
    constructor(
        private userService: UserService,
        private readonly configService: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.getOrThrow('app.jwtSecret'),
        });
    }

    async validate(payload: JwtPayload) {
        const user = await this.userService.findById(payload.sub);

        if (!user) {
            throw new AppError(
                'User does not found',
                HTTP_STATUS_CODE.NOT_FOUND
            );
        }

        if (user.serial !== payload.serial) {
            throw new AppError('Token revoked', HTTP_STATUS_CODE.UNAUTHORIZED);
        }

        return user;
    }
}
