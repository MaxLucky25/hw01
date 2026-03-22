import {
    IsDefined,
    IsInt,
    IsString,
    Max,
    MaxLength,
    Min,
    MinLength,
} from 'class-validator';
import {
    COMMENT_MAX_LENGTH,
    COMMENT_MIN_LENGTH,
    MAX_SCORE,
    MIN_SCORE,
} from './constraints/review.constraints.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
    @ApiPropertyOptional({ example: '3' })
    @IsDefined()
    @IsInt()
    @Min(MIN_SCORE)
    @Max(MAX_SCORE)
    score: number;

    @ApiPropertyOptional({ example: 'That is my favorite vinyl record' })
    @IsDefined()
    @IsString()
    @MinLength(COMMENT_MIN_LENGTH)
    @MaxLength(COMMENT_MAX_LENGTH)
    comment: string;
}
