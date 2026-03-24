import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/db/typeorm.config.js';
import { AppConfig } from './config/app.env.validation.js';
import { DbConfig } from './config/db.env.validation.js';
import { CoreModule } from './core/core-module.js';
import { AuthManageModule } from './modules/auth-manage/auth-manage.module.js';
import { VinylModule } from './modules/vinyls/vinyl.module.js';
import { ReviewModule } from './modules/reviews/review.module.js';
import { IntegrateEnvConfig } from './config/integrate.env.validation.js';
import { PurchaseModule } from './modules/purchases/purchase.module.js';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { LogsModule } from './modules/logs/logs.module.js';

const configModule = ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: `.env.${process.env.NODE_ENV ?? 'testing'}`,
    load: [AppConfig, DbConfig, IntegrateEnvConfig],
});
const typeOrmModule = TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: typeOrmConfig,
});

@Module({
    imports: [
        EventEmitterModule.forRoot(),
        CoreModule,
        configModule,
        typeOrmModule,
        AuthManageModule,
        VinylModule,
        ReviewModule,
        PurchaseModule,
        LogsModule,
    ],
})
export class AppModule {}
