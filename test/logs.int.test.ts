import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { UserRole } from '../src/modules/auth-manage/user/entity/enum/user-role.enum.js';
import { AuthService } from '../src/modules/auth-manage/auth/service/auth.service.js';
import { Log } from '../src/modules/logs/entity/log.entity.js';
import { LogAction } from '../src/modules/logs/entity/enum/log-action.enum.js';
import { Vinyl } from '../src/modules/vinyls/entity/vinyls.entity.js';

describe('Logs integration tests', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let authService: AuthService;

    let adminUser: User;
    let userUser: User;

    let adminToken: string;
    let userToken: string;

    const loggerMock = {
        info: () => {},
        log: () => {},
        error: () => {},
    };

    before(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(AppLogger)
            .useValue(loggerMock)
            .compile();

        app = moduleRef.createNestApplication();
        validationPipeSetup(app);
        await app.init();

        dataSource = app.get(DataSource);
        authService = app.get(AuthService);

        const userRepo = dataSource.getRepository(User);

        adminUser = await userRepo.save({
            googleId: `1111`,
            email: `admin@test.com`,
            firstName: 'John',
            lastName: 'Dory',
            avatar: null,
            birthday: null,
            role: UserRole.ADMIN,
            serial: 0,
        });

        userUser = await userRepo.save({
            googleId: '2222',
            email: 'user@test.com',
            firstName: 'User',
            lastName: 'Logs',
            avatar: null,
            birthday: null,
            role: UserRole.USER,
            serial: 0,
        });

        adminToken = await authService.loginByGoogle({
            id: adminUser.googleId,
            email: adminUser.email,
        });

        userToken = await authService.loginByGoogle({
            id: userUser.googleId,
            email: userUser.email,
        });
    });

    beforeEach(async () => {
        await dataSource.query('DELETE FROM logs');

        const logsRepo = dataSource.getRepository(Log);
        await logsRepo.save([
            {
                action: LogAction.CREATE,
                entityId: adminUser.id,
                entityName: 'User',
                userId: adminUser.id,
            },
            {
                action: LogAction.UPDATE,
                entityId: userUser.id,
                entityName: 'Vinyl',
                userId: adminUser.id,
            },
            {
                action: LogAction.DELETE,
                entityId: userUser.id,
                entityName: 'Review',
                userId: userUser.id,
            },
        ]);
    });

    after(async () => {
        await dataSource.query('DELETE FROM logs');
        await dataSource.query('DELETE FROM reviews');
        await dataSource.query('DELETE FROM vinyls');
        await dataSource.query('DELETE FROM users');
        await app.close();
    });

    describe('GET /logs/admin/allLogs', () => {
        it('Returns 401 when request is unauthorized', async () => {
            const res = await request(app.getHttpServer()).get(
                '/logs/admin/allLogs'
            );
            assert.equal(res.status, 401);
        });

        it('Returns 403 when user is not admin', async () => {
            const res = await request(app.getHttpServer())
                .get('/logs/admin/allLogs')
                .set('Authorization', `Bearer ${userToken}`);

            assert.equal(res.status, 403);
        });

        it('Returns 200 and paginated logs for admin', async () => {
            const res = await request(app.getHttpServer())
                .get('/logs/admin/allLogs')
                .set('Authorization', `Bearer ${adminToken}`);

            assert.equal(res.status, 200);
            assert.equal(res.body.page, 1);
            assert.equal(res.body.pageSize, 10);
            assert.equal(res.body.totalCount, 3);
            assert.equal(res.body.pagesCount, 1);
            assert.ok(Array.isArray(res.body.items));
            assert.equal(res.body.items.length, 3);
        });

        it('Filters logs by action', async () => {
            const res = await request(app.getHttpServer())
                .get('/logs/admin/allLogs')
                .set('Authorization', `Bearer ${adminToken}`)
                .query({ action: LogAction.UPDATE });

            assert.equal(res.status, 200);
            assert.equal(res.body.totalCount, 1);
            assert.equal(res.body.items[0].action, LogAction.UPDATE);
        });

        it('Filters logs by entityName', async () => {
            const res = await request(app.getHttpServer())
                .get('/logs/admin/allLogs')
                .set('Authorization', `Bearer ${adminToken}`)
                .query({ entityName: 'vin' });

            assert.equal(res.status, 200);
            assert.equal(res.body.totalCount, 1);
            assert.equal(res.body.items[0].entityName, 'Vinyl');
        });

        it('Returns 400 for invalid query params', async () => {
            const res = await request(app.getHttpServer())
                .get('/logs/admin/allLogs')
                .set('Authorization', `Bearer ${adminToken}`)
                .query({ pageNumber: 0 });

            assert.equal(res.status, 400);
        });
    });

    describe('Side effects: logs creation', () => {
        it('Creates UPDATE log when vinyl is updated by admin', async () => {
            const vinylRepo = dataSource.getRepository(Vinyl);
            const logsRepo = dataSource.getRepository(Log);

            const vinyl = await vinylRepo.save({
                price: 100,
                image: 'https://example.com/firs.jpg',
                name: 'First test vinyl',
                authorName: 'First Author',
                description: 'Some description for vinyl',
            });

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${vinyl.id}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ name: 'After update' });

            assert.equal(res.status, 204);

            const log = await logsRepo.findOne({
                where: {
                    action: LogAction.UPDATE,
                    entityName: 'Vinyl',
                    entityId: vinyl.id,
                    userId: adminUser.id,
                },
                order: { createdAt: 'DESC' },
            });

            assert.ok(log);
        });

        it('Creates CREATE log when review is created', async () => {
            const vinylRepo = dataSource.getRepository(Vinyl);
            const logsRepo = dataSource.getRepository(Log);

            const vinyl = await vinylRepo.save({
                price: 300,
                image: 'https://example.com/second.jpg',
                name: 'Second test vinyl',
                authorName: 'Second Author',
                description: 'Some description for vinyl',
            });

            const res = await request(app.getHttpServer())
                .post(`/review/create/${vinyl.id}`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ comment: 'Great vinyl!', score: 5 });

            assert.equal(res.status, 201);
            assert.ok(res.body?.id);

            const log = await logsRepo.findOne({
                where: {
                    action: LogAction.CREATE,
                    entityName: 'Review',
                    entityId: res.body.id,
                    userId: userUser.id,
                },
                order: { createdAt: 'DESC' },
            });

            assert.ok(log);
        });

        it('Creates DELETE log when user deletes own profile', async () => {
            const logsRepo = dataSource.getRepository(Log);

            const res = await request(app.getHttpServer())
                .delete('/users/profile/delete')
                .set('Authorization', `Bearer ${adminToken}`);

            assert.equal(res.status, 204);

            const log = await logsRepo.findOne({
                where: {
                    action: LogAction.DELETE,
                    entityName: 'User',
                    entityId: adminUser.id,
                    userId: adminUser.id,
                },
                order: { createdAt: 'DESC' },
            });

            assert.ok(log);
        });
    });
});
