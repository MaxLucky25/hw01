import { Module } from '@nestjs/common';
import { UserService } from './user/service/user.service.js';
import { UserController } from './user/controller/user.controller.js';
import { User } from './user/entity/user.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreModule } from '../../core/core-module.js';
import { AuthController } from './auth/controller/auth.controller.js';
import { AuthService } from './auth/service/auth.service.js';
import { JwtStrategy } from './auth-guards/jwt.strategy.js';
import { GoogleStrategy } from './auth-guards/google.strategy.js';
import { LogsModule } from '../logs/logs.module.js';

@Module({
    imports: [TypeOrmModule.forFeature([User]), CoreModule, LogsModule],
    providers: [AuthService, UserService, JwtStrategy, GoogleStrategy],
    controllers: [UserController, AuthController],
    exports: [UserService, AuthService],
})
export class AuthManageModule {}
