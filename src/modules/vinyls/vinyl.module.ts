import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VinylService } from './service/vinyl.service.js';
import { VinylController } from './controller/vinyl.controller.js';
import { Vinyl } from './entity/vinyls.entity.js';
import { VINYL_SERVICE } from './interface/service-interface/vinyl-service.interface.js';
import { LogsModule } from '../logs/logs.module.js';

@Module({
    imports: [TypeOrmModule.forFeature([Vinyl]), LogsModule],
    providers: [
        VinylService,
        {
            provide: VINYL_SERVICE,
            useExisting: VinylService,
        },
    ],
    controllers: [VinylController],
    exports: [VINYL_SERVICE],
})
export class VinylModule {}
