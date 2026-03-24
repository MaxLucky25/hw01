import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ReviewService } from '../service/review.service.js';
import { AuthGuard } from '@nestjs/passport';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import type { ITypedRequest } from '../../../core/interface/typed-request.js';
import { CreateReviewDto } from '../dto/create-review.dto.js';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { AdminGuard } from '../../../core/guards/admin-guard.js';
import { BaseQueryParam } from '../../../core/dto/base-query.dto.js';

@ApiTags('Reviews')
@Controller('review')
export class ReviewController {
    constructor(private readonly reviewService: ReviewService) {}

    @Post('create/:id')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Create new review for vinyl record',
    })
    @ApiBody({ type: CreateReviewDto })
    @ApiResponse({ status: 201, description: 'Create' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 404, description: 'Not found' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.CREATED)
    async createVinyls(
        @Req() req: ITypedRequest,
        @Param('id') vinylId: string,
        @Body() body: CreateReviewDto
    ) {
        const userId = req.user.id;
        const result = await this.reviewService.createReview(
            userId,
            vinylId,
            body
        );
        return { id: result.id };
    }

    @Delete('admin/delete/:id')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Delete review ',
    })
    @ApiResponse({ status: 204, description: 'No content' })
    @ApiResponse({ status: 403, description: 'Forbidden not allowed access' })
    @ApiResponse({ status: 404, description: 'Not found' })
    @UseGuards(AuthGuard('jwt'), AdminGuard)
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async deleteReview(@Req() req: ITypedRequest, @Param('id') id: string) {
        const userId = req.user.id;
        await this.reviewService.deleteReview(id, userId);
    }

    @Get('getAll/:id')
    @ApiOperation({
        summary: 'Get list all review for current vinyl record',
    })
    @ApiQuery({ type: BaseQueryParam })
    @ApiResponse({ status: 200, description: 'OK' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 404, description: 'Not found' })
    @HttpCode(HTTP_STATUS_CODE.OK)
    async findAllReviewForPost(
        @Param('id') id: string,
        @Query() query: BaseQueryParam
    ) {
        return await this.reviewService.getAllReviewForVinyl(id, query);
    }
}
