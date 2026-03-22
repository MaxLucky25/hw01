import { VinylSortBy } from './enum/vinyl-sort-by.enum.js';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SortDirection } from './enum/sort-direction.enum.js';
import { BaseQueryParam } from '../../../core/dto/base-query.dto.js';

export class VinylsQueryParams extends BaseQueryParam {
    @IsEnum(VinylSortBy)
    sortBy: VinylSortBy = VinylSortBy.CreatedAt;

    @IsEnum(SortDirection)
    sortDirection: SortDirection = SortDirection.Desc;

    @IsOptional()
    @IsString()
    searchNameTerm: string | null = null;

    @IsOptional()
    @IsString()
    searchAuthorTerm: string | null = null;
}
