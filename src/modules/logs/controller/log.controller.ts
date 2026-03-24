import { Controller, Get, HttpCode, Query, UseGuards } from '@nestjs/common';
import { LogsService } from '../service/logs.service.js';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard } from '../../../core/guards/admin-guard.js';
import { HTTP_STATUS_CODE } from '../../../core/constants/status-code.constants.js';
import { LogsQueryDto } from '../dto/logs-query.dto.js';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private logsService: LogsService) {}

    @Get('admin/allLogs')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get system logs (admin only)' })
    @ApiQuery({ type: LogsQueryDto })
    @ApiResponse({ status: 200, description: 'Logs returned' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden' })
    @UseGuards(AuthGuard('jwt'), AdminGuard)
    @HttpCode(HTTP_STATUS_CODE.OK)
    async getAll(@Query() query: LogsQueryDto) {
        return this.logsService.getAll(query);
    }
}
