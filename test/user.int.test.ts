import { after, before, describe, it } from 'node:test';
import type { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { LogsService } from '../src/modules/logs/service/logs.service.js';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import { AuthService } from '../src/modules/auth-manage/auth/service/auth.service.js';
import request from 'supertest';
import assert from 'node:assert/strict';

describe('User integration tests', () => {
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
        googleId: `1111`,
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

    describe('GET /users/profile/me', () => {
        it('Returns 200 status code and user profile', async () => {
            const res = await request(app.getHttpServer())
                .get('/users/profile/me')
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 200);
            assert.ok(res.body);
            assert.equal(res.body.id, testUser.id);
            assert.equal(res.body.email, testUser.email);
            assert.equal(res.body.firstName, testUser.firstName);
            assert.equal(res.body.lastName, testUser.lastName);
            assert.ok(Array.isArray(res.body.reviews));
            assert.ok(Array.isArray(res.body.purchases));
        });

        it('Returns unauthorized error', async () => {
            const res = await request(app.getHttpServer()).get(
                '/users/profile/me'
            );

            assert.equal(res.status, 401);
        });
    });

    describe('PATCH /users/profile/update', () => {
        it('Returns 204 status code and updates user in database', async () => {
            const payload = {
                firstName: 'Jane',
                lastName: 'Updated',
            };

            const res = await request(app.getHttpServer())
                .patch('/users/profile/update')
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 204);

            const reloaded = await dataSource
                .getRepository(User)
                .findOne({ where: { id: testUser.id } });

            assert.ok(reloaded);
            assert.equal(reloaded.firstName, payload.firstName);
            assert.equal(reloaded.lastName, payload.lastName);
            assert.equal(reloaded.email, testUser.email);
        });

        it('Returns validation error', async () => {
            const payload = {
                firstName: 'A',
            };

            const res = await request(app.getHttpServer())
                .patch('/users/profile/update')
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 400);
        });

        it('Returns unauthorized error', async () => {
            const res = await request(app.getHttpServer())
                .patch('/users/profile/update')
                .send({ firstName: 'Valid' });

            assert.equal(res.status, 401);
        });
    });

    describe('DELETE /users/profile/delete', () => {
        it('Returns unauthorized error', async () => {
            const res = await request(app.getHttpServer()).delete(
                '/users/profile/delete'
            );

            assert.equal(res.status, 401);
        });

        it('Returns 204 status code and removes user from database', async () => {
            const res = await request(app.getHttpServer())
                .delete('/users/profile/delete')
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 204);

            const deleted = await dataSource
                .getRepository(User)
                .findOne({ where: { id: testUser.id } });

            assert.equal(deleted, null);
        });
    });
});
