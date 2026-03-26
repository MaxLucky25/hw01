import { beforeEach, describe, it } from 'node:test';
import { UserService } from '../user.service.js';
import assert from 'node:assert/strict';
import { AppError } from '../../../../../core/typed-error/app-error.js';
import { HTTP_STATUS_CODE } from '../../../../../core/constants/status-code.constants.js';

describe('UserService unit tests', () => {
    let service: UserService;

    const userRepositoryMock = {
        findOne: async () => null,
        update: async () => ({ affected: 0 }),
        delete: async () => ({ affected: 0 }),
    };

    const logsServiceMock = {
        write: async () => {},
    };

    beforeEach(() => {
        service = new UserService(
            userRepositoryMock as any,
            logsServiceMock as any
        );
    });

    it('Throw NOT_FOUND when profile is missing', async () => {
        await assert.rejects(
            service.profile('missing'),
            (err: unknown) =>
                err instanceof AppError &&
                err.statusCode === HTTP_STATUS_CODE.NOT_FOUND
        );
    });

    it('Throw NOT_FOUND when update profile does not exist', async () => {
        await assert.rejects(
            service.updateProfile('missing', { firstName: 'John' } as any),
            (err: unknown) =>
                err instanceof AppError &&
                err.statusCode === HTTP_STATUS_CODE.NOT_FOUND
        );
    });

    it('Throw NOT_FOUND when delete profile does not exist', async () => {
        await assert.rejects(
            service.deleteProfile('missing'),
            (err: unknown) =>
                err instanceof AppError &&
                err.statusCode === HTTP_STATUS_CODE.NOT_FOUND
        );
    });
});
