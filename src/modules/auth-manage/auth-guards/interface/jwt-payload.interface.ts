import type { UserRole } from '../../user/entity/enum/user-role.enum.js';

export interface JwtPayload {
    sub: string;
    role: UserRole;
    serial: number;
}
