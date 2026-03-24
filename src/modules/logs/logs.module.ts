import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Log } from './entity/log.entity.js';
import { LogsService } from './service/logs.service.js';
import { LogsController } from './controller/log.controller.js';
import { LOGS_SERVICE } from './service-interface/logs.service.interface.js';

@Module({
    imports: [TypeOrmModule.forFeature([Log])],
    providers: [
        LogsService,
        {
            provide: LOGS_SERVICE,
            useExisting: LogsService,
        },
    ],
    controllers: [LogsController],
    exports: [LOGS_SERVICE],
})
export class LogsModule {}
