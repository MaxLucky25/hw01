import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { LogsService } from '../src/modules/logs/service/logs.service.js';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { AuthService } from '../src/modules/auth-manage/auth/service/auth.service.js';

describe('Auth integration tests', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let testUser: User;
    let token: string;

    const loggerMock = {
        info: () => {},
        log: () => {},
        error: () => {},
    };

    const logsServiceMock = {
        write: async () => {},
    };

    const userData = {
        googleId: `111`,
        email: `user@test.com`,
        firstName: 'John',
        lastName: 'Dory',
        avatar: null,
        birthday: null,
    };

    before(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(AppLogger)
            .useValue(loggerMock)
            .overrideProvider(LogsService)
            .useValue(logsServiceMock)
            .compile();

        app = moduleRef.createNestApplication();
        validationPipeSetup(app);
        await app.init();

        dataSource = app.get(DataSource);
        const authService = app.get(AuthService);
        const userRepo = dataSource.getRepository(User);

        testUser = await userRepo.save(userData);

        token = await authService.loginByGoogle({
            id: testUser.googleId,
            email: testUser.email,
        });
    });

    after(async () => {
        await dataSource.query('DELETE FROM users');
        await app.close();
    });

    describe('POST /auth/logout', () => {
        it('Returns 204 status code and increments user serial', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/logout')
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 204);

            const reloaded = await dataSource
                .getRepository(User)
                .findOne({ where: { id: testUser.id } });

            assert.ok(reloaded);
            assert.equal(reloaded.serial, 1);
        });

        it('Returns  unauthorized error', async () => {
            const res = await request(app.getHttpServer()).post('/auth/logout');

            assert.equal(res.status, 401);
        });

        it('Returns token revoked error', async () => {
            const authService = app.get(AuthService);
            const freshToken = await authService.loginByGoogle({
                id: testUser.googleId,
                email: testUser.email,
            });

            await request(app.getHttpServer())
                .post('/auth/logout')
                .set('Authorization', `Bearer ${freshToken}`);

            const res = await request(app.getHttpServer())
                .post('/auth/logout')
                .set('Authorization', `Bearer ${freshToken}`);

            assert.equal(res.status, 401);
        });
    });
});
