import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/db/typeorm.config.js';
import { AppConfig } from './config/app.env.validation.js';
import { DbConfig } from './config/db.env.validation.js';
import { CoreModule } from './core/core-module.js';
import { AuthManageModule } from './modules/auth-manage/auth-manage.module.js';

const configModule = ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: process.env.NODE_ENV === 'testing' ? '.env.testing' : '.env',
    load: [AppConfig, DbConfig],
});
const typeOrmModule = TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: typeOrmConfig,
});

@Module({
    imports: [CoreModule, configModule, typeOrmModule, AuthManageModule],
})
export class AppModule {}
