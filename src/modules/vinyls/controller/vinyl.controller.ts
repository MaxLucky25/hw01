import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { VinylService } from '../service/vinyl.service.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { CreateVinylDto } from '../dto/create-vinyl.dto.js';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard } from '../../../core/guards/admin-guard.js';
import { EditVinylDto } from '../dto/edit-vinyl.dto.js';
import { VinylsQueryParams } from '../dto/vinyls-query-param.dto.js';
import { OptionalJwtGuard } from '../../../core/guards/optional-jwt.guard.js';
import { IsAuthenticated } from '../decorator/optional-user.decorator.js';
import type { ITypedRequest } from '../../../core/interface/typed-request.js';

@ApiTags('Vinyls')
@Controller('vinyls')
export class VinylController {
    constructor(private readonly vinylService: VinylService) {}

    @Get('getAll')
    @ApiOperation({
        summary: 'Get list all Vinyls',
    })
    @ApiQuery({ type: VinylsQueryParams })
    @ApiResponse({ status: 200, description: 'OK' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @UseGuards(OptionalJwtGuard)
    @HttpCode(HTTP_STATUS_CODE.OK)
    async findAll(
        @IsAuthenticated() isAuth: boolean,
        @Query() query: VinylsQueryParams
    ) {
        return await this.vinylService.getAllVinyls(isAuth, query);
    }

    @Post('admin/create')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Create new Vinyl record',
    })
    @ApiBody({ type: CreateVinylDto })
    @ApiResponse({ status: 201, description: 'Create' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden not allowed access' })
    @UseGuards(AuthGuard('jwt'), AdminGuard)
    @HttpCode(HTTP_STATUS_CODE.CREATED)
    async createVinyl(
        @Req() req: ITypedRequest,
        @Body() body: CreateVinylDto
    ): Promise<{ id: string }> {
        const userId = req.user.id;
        const vinyl = await this.vinylService.createVinyl(body, userId);
        return { id: vinyl.id };
    }

    @Patch('admin/edit/:id')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Edit Vinyl record',
    })
    @ApiBody({ type: EditVinylDto })
    @ApiResponse({ status: 204, description: 'No content' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden not allowed access' })
    @UseGuards(AuthGuard('jwt'), AdminGuard)
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async editVinyl(
        @Req() req: ITypedRequest,
        @Param('id') id: string,
        @Body() body: EditVinylDto
    ) {
        const userId = req.user.id;
        await this.vinylService.editVinyl(id, body, userId);
    }

    @Delete('admin/delete/:id')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Delete Vinyl record',
    })
    @ApiResponse({ status: 204, description: 'No content' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden not allowed access' })
    @ApiResponse({ status: 404, description: 'Not found' })
    @UseGuards(AuthGuard('jwt'), AdminGuard)
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async deleteVinyl(@Req() req: ITypedRequest, @Param('id') id: string) {
        const userId = req.user.id;
        await this.vinylService.deleteVinyl(id, userId);
    }
}
