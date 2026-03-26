import { beforeEach, describe, it } from 'node:test';
import { AuthService } from '../auth.service.js';
import assert from 'node:assert/strict';
import { AppError } from '../../../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../../../core/constants/status-code.constants.js';
import { UserRole } from '../../../user/entity/enum/user-role.enum.js';
import type { User } from '../../../user/entity/user.entity.js';

describe('AuthService unit tests', () => {
    let service: AuthService;
    let savedUser: User | null;

    const repoMock = {
        findOne: async () => null,

        create: (data: any) => ({ id: 'u1', serial: 0, ...data }),

        save: async (user: any) => {
            savedUser = user;
            return user;
        },
    };

    const configMock = {
        get: (key: string) => {
            if (key === 'app.jwtSecret') return 'test-secret';
            if (key === 'app.jwtExpiresIn') return '1h';
            return undefined;
        },
    };

    const logsMock = {
        write: async () => {},
    };

    beforeEach(() => {
        savedUser = null;
        service = new AuthService(
            repoMock as any,
            configMock as any,
            logsMock as any
        );
    });

    describe('loginByGoogle', () => {
        it('Throw BAD_REQUEST when google account has no email', async () => {
            await assert.rejects(
                service.loginByGoogle({ id: 'g1', email: '' } as any),
                (err: unknown) =>
                    err instanceof AppError &&
                    err.statusCode === HTTP_STATUS_CODE.BAD_REQUEST
            );
        });

        it('Create new user when user does not exist', async () => {
            const token = await service.loginByGoogle({
                id: '1111',
                email: 'new@test.com',
                firstName: 'New',
                lastName: 'User',
            });

            assert.equal(typeof token, 'string');
            assert.ok(savedUser);
            assert.equal(savedUser.googleId, '1111');
            assert.equal(savedUser.role, UserRole.USER);
        });
    });

    describe('logout', () => {
        it('Throw NOT_FOUND when user does not exist', async () => {
            await assert.rejects(
                service.logout('missing-id'),
                (err: unknown) =>
                    err instanceof AppError &&
                    err.statusCode === HTTP_STATUS_CODE.NOT_FOUND
            );
        });
    });
});
