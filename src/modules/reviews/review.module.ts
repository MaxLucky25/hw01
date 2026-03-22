import { Module } from '@nestjs/common';
import { ReviewService } from './service/review.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './entity/review.entity.js';
import { ReviewController } from './controller/review.controller.js';
import { VinylModule } from '../vinyls/vinyl.module.js';

@Module({
    imports: [TypeOrmModule.forFeature([Review]), VinylModule],
    providers: [ReviewService],
    controllers: [ReviewController],
    exports: [ReviewService],
})
export class ReviewModule {}
