import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../../modules/auth-manage/user/entity/user.entity.js';
import { Vinyl } from '../../modules/vinyls/entity/vinyls.entity.js';
import { Review } from '../../modules/reviews/entity/review.entity.js';
import { Purchase } from '../../modules/purchases/entity/purchase.entity.js';
import { Log } from '../../modules/logs/entity/log.entity.js';

export const typeOrmConfig = (
    configService: ConfigService
): TypeOrmModuleOptions => ({
    type: 'mysql',
    host: configService.getOrThrow<string>('db.host'),
    port: configService.getOrThrow<number>('db.port'),
    username: configService.getOrThrow<string>('db.username'),
    password: configService.getOrThrow<string>('db.password'),
    database: configService.getOrThrow<string>('db.database'),
    entities: [User, Vinyl, Review, Purchase, Log],
    synchronize: false,

    ssl: {
        rejectUnauthorized: false, //for aiven
    },
});
