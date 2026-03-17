import { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const typeOrmConfig = (
    configService: ConfigService
): TypeOrmModuleOptions => ({
    type: 'mysql',
    host: configService.getOrThrow<string>('db.host'),
    port: configService.getOrThrow<number>('db.port'),
    username: configService.getOrThrow<string>('db.username'),
    password: configService.getOrThrow<string>('db.password'),
    database: configService.getOrThrow<string>('db.database'),
    entities: [],
    synchronize: true,
    autoLoadEntities: true,

    ssl: {
        rejectUnauthorized: false, //for aiven
    },
});
