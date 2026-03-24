import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Patch,
    Req,
    UseGuards,
} from '@nestjs/common';
import { UserService } from '../service/user.service.js';
import { UpdateUserDto } from '../dto/update-user.dto.js';
import {
    ApiBearerAuth,
    ApiBody,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { HTTP_STATUS_CODE } from '../../../../core/constants/status-code.constants.js';
import type { ITypedRequest } from '../../../../core/interface/typed-request.js';
import { AuthGuard } from '@nestjs/passport';
import type { ProfileViewType } from '../types/profile/profile-view.type.js';

@ApiTags('Users')
@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('profile/me')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({
        status: 200,
        description: 'User profile with purchases and reviews returned',
    })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.OK)
    async getProfile(@Req() req: ITypedRequest): Promise<ProfileViewType> {
        return await this.userService.profile(req.user.id);
    }

    @Patch('profile/update')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Update profile fields: firstName, lastName, birthday, avatar',
    })
    @ApiBody({ type: UpdateUserDto })
    @ApiResponse({ status: 204, description: 'No content' })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async updateUser(
        @Req() req: ITypedRequest,
        @Body() body: UpdateUserDto
    ): Promise<void> {
        await this.userService.updateProfile(req.user.id, body);
    }

    @Delete('profile/delete')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Delete current user profile' })
    @ApiResponse({ status: 204, description: 'Profile deleted' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async deleteProfile(@Req() req: ITypedRequest): Promise<void> {
        await this.userService.deleteProfile(req.user.id);
    }
}
