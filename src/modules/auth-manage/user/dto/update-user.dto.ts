import {
    IsDateString,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import {
    FIRST_NAME_MAX_LENGTH,
    FIRST_NAME_MIN_LENGTH,
    LAST_NAME_MAX_LENGTH,
    LAST_NAME_MIN_LENGTH,
} from './constraints/users-constraints.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'Ivan' })
    @IsOptional()
    @IsString()
    @MinLength(FIRST_NAME_MIN_LENGTH)
    @MaxLength(FIRST_NAME_MAX_LENGTH)
    firstName: string;

    @ApiPropertyOptional({ example: 'Ivanov' })
    @IsOptional()
    @IsString()
    @MinLength(LAST_NAME_MIN_LENGTH)
    @MaxLength(LAST_NAME_MAX_LENGTH)
    lastName: string;

    @ApiPropertyOptional({ example: '1999-06-21' })
    @IsOptional()
    @IsDateString()
    birthday: string;

    @ApiPropertyOptional({
        example: 'https://example.com/avatar.png',
        description: 'Avatar URL',
    })
    @IsOptional()
    @IsString()
    avatar: string;
}
