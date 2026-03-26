import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    AUTHOR_NAME_MAX_LENGTH,
    AUTHOR_NAME_MIN_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    DESCRIPTION_MIN_LENGTH,
    NAME_MAX_LENGTH,
    NAME_MIN_LENGTH,
    PRICE_MIN_LENGTH,
} from './constraints/vinyl.constraints.js';

export class EditVinylDto {
    @ApiPropertyOptional({ example: '1000' })
    @IsOptional()
    @IsInt()
    @Min(PRICE_MIN_LENGTH)
    price: number;

    @ApiPropertyOptional({
        example:
            'https://support.google.com/photos/thread/403921543/%D00%D1%80%D0%BA%D0%B8?hl=ru],',
    })
    @IsOptional()
    @IsString()
    image: string;

    @ApiPropertyOptional({ example: 'Jazz symfony' })
    @IsOptional()
    @IsString()
    @MinLength(NAME_MIN_LENGTH)
    @MaxLength(NAME_MAX_LENGTH)
    name: string;

    @ApiPropertyOptional({ example: 'Ray Charles' })
    @IsOptional()
    @IsString()
    @MinLength(AUTHOR_NAME_MIN_LENGTH)
    @MaxLength(AUTHOR_NAME_MAX_LENGTH)
    authorName: string;

    @ApiPropertyOptional({
        example: 'Classic jazz music with legendary piano master',
    })
    @IsOptional()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    @MaxLength(DESCRIPTION_MAX_LENGTH)
    description: string;
}
