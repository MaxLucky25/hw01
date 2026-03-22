import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsDefined,
    IsString,
    MinLength,
    MaxLength,
    IsUrl,
} from 'class-validator';
import {
    AUTHOR_NAME_MAX_LENGTH,
    AUTHOR_NAME_MIN_LENGTH,
    DESCRIPTION_MAX_LENGTH,
    DESCRIPTION_MIN_LENGTH,
    NAME_MAX_LENGTH,
    NAME_MIN_LENGTH,
} from './constraints/vinyl.constraints.js';

export class CreateVinylDto {
    @ApiPropertyOptional({ example: '1000' })
    @IsInt()
    price: number;

    @ApiPropertyOptional({
        example:
            'https://support.google.com/photos/thread/403921543/%D00%D1%80%D0%BA%D0%B8?hl=ru],',
    })
    @IsDefined()
    @IsUrl()
    @IsString()
    image: string;

    @ApiPropertyOptional({ example: 'Jazz symfony' })
    @IsDefined()
    @IsString()
    @MinLength(NAME_MIN_LENGTH)
    @MaxLength(NAME_MAX_LENGTH)
    name: string;

    @ApiPropertyOptional({ example: 'Ray Charles' })
    @IsDefined()
    @IsString()
    @MinLength(AUTHOR_NAME_MIN_LENGTH)
    @MaxLength(AUTHOR_NAME_MAX_LENGTH)
    authorName: string;

    @ApiPropertyOptional({
        example: 'Classic jazz music with legendary piano master',
    })
    @IsDefined()
    @IsString()
    @MinLength(DESCRIPTION_MIN_LENGTH)
    @MaxLength(DESCRIPTION_MAX_LENGTH)
    description: string;
}
