import { UserRole } from '../entity/enum/user-role.enum.js';

export interface UserInterface {
    id: string;
    googleId: string;
    firstName: string | null;
    lastName: string | null;
    avatar: string | null;
    birthday: string | null;
    email: string;
    role: UserRole;
    serial: number;
    createdAt: Date;
    updatedAt: Date;
}
