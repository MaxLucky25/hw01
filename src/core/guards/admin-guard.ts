import {
    type CanActivate,
    type ExecutionContext,
    Injectable,
} from '@nestjs/common';
import { AppError } from '../typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../constants/status-code.constants.js';
import { UserRole } from '../../modules/auth-manage/user/entity/enum/user-role.enum.js';

@Injectable()
export class AdminGuard implements CanActivate {
    canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest();
        const user = req.user;

        if (!user || user.role !== UserRole.ADMIN) {
            throw new AppError(
                'Access denied, only admin',
                HTTP_STATUS_CODE.FORBIDDEN
            );
        }

        return true;
    }
}
