import { BaseQueryParam } from '../../../core/dto/base-query.dto.js';
import { LogAction } from '../entity/enum/log-action.enum.js';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class LogsQueryDto extends BaseQueryParam {
    @ApiPropertyOptional({ enum: LogAction, example: LogAction.CREATE })
    @IsOptional()
    @IsEnum(LogAction)
    action?: LogAction;

    @ApiPropertyOptional({ example: 'User' })
    @IsOptional()
    @IsString()
    entityName?: string;
}
