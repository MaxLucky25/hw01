import {
    Req,
    Controller,
    HttpCode,
    Post,
    UseGuards,
    Get,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from '../service/auth.service.js';
import type { ITypedRequest } from '../../../../core/interface/typed-request.js';
import { HTTP_STATUS_CODE } from '../../../../core/constants/status-code.constants.js';
import type { ITypedGoogleReq } from '../../../../core/interface/typed-google.req.js';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Get('google')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Start Google SSO flow' })
    @ApiResponse({
        status: 302,
        description: 'Redirect to Google OAuth consent screen',
    })
    @UseGuards(AuthGuard('google'))
    async googleAuth() {}

    @Get('google/callback')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Google SSO callback' })
    @ApiResponse({
        status: 200,
        description: 'SSO successful, returns JWT token',
    })
    @ApiResponse({ status: 401, description: 'Google authentication failed' })
    @UseGuards(AuthGuard('google'))
    @HttpCode(HTTP_STATUS_CODE.OK)
    async googleAuthRedirect(@Req() req: ITypedGoogleReq) {
        const token = await this.authService.loginByGoogle(req.user);
        return { token };
    }

    @Post('logout')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Logout current user (invalidate token serial)' })
    @ApiResponse({ status: 204, description: 'Logout successful' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @UseGuards(AuthGuard('jwt'))
    @HttpCode(HTTP_STATUS_CODE.NO_CONTENT)
    async logout(@Req() req: ITypedRequest) {
        await this.authService.logout(req.user.id);
    }
}
