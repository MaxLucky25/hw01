import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import { Vinyl } from '../src/modules/vinyls/entity/vinyls.entity.js';
import { UserRole } from '../src/modules/auth-manage/user/entity/enum/user-role.enum.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { AuthService } from '../src/modules/auth-manage/auth/service/auth.service.js';
import { LogsService } from '../src/modules/logs/service/logs.service.js';

describe('Vinyls integrations tests', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let firstVinyl: Vinyl;
    let secondVinyl: Vinyl;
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

    const firstVinylData = {
        price: 100,
        image: 'https://example.com/firs.jpg',
        name: 'First test vinyl',
        authorName: 'First Author',
        description: 'Some description for vinyl',
    };
    const secondVinylData = {
        price: 300,
        image: 'https://example.com/second.jpg',
        name: 'Second test vinyl',
        authorName: 'Second Author',
        description: 'Some description for vinyl',
    };

    const userData = {
        googleId: '1111',
        email: 'test@test.com',
        firstName: 'John',
        lastName: 'Dory',
        avatar: null,
        birthday: null,
        role: UserRole.ADMIN,
        serial: 0,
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
        const repo = dataSource.getRepository(Vinyl);

        testUser = await userRepo.save(userData);

        token = await authService.loginByGoogle({
            id: testUser.googleId,
            email: testUser.email,
        });

        firstVinyl = await repo.save(firstVinylData);
        secondVinyl = await repo.save(secondVinylData);
    });

    after(async () => {
        await dataSource.query('DELETE FROM users');
        await dataSource.query('DELETE FROM vinyls');
        await app.close();
    });

    describe('GET /vinyls/getAll', () => {
        it(' Returns paginated and sorting list vinyls', async () => {
            const res = await request(app.getHttpServer())
                .get('/vinyls/getAll')
                .query({ sortBy: 'price', sortDirection: 'asc' });

            assert.equal(res.status, 200);
            assert.ok(res.body, 'response body should exist');

            assert.equal(res.body.page, 1);
            assert.equal(res.body.pageSize, 10);

            assert.equal(res.body.totalCount, 2);
            assert.ok(Array.isArray(res.body.items));

            assert.equal(res.body.items[0].price, 100);
            assert.equal(res.body.items[1].price, 300);
            assert.equal(res.body.items[1].name, 'Second test vinyl');
        });

        it('Returns 400 for invalid query params', async () => {
            const res = await request(app.getHttpServer())
                .get('/vinyls/getAll')
                .query({ pageNumber: 0 });

            assert.equal(res.status, 400);
        });

        it('Returns no filtered list vinyl', async () => {
            const res = await request(app.getHttpServer())
                .get('/vinyls/getAll')
                .query({ searchNameTerm: 'First' });

            assert.equal(res.status, 200);
            assert.equal(res.body.totalCount, 2);
        });

        it('Returns filtered by name list vinyls, authorisation request', async () => {
            const res = await request(app.getHttpServer())
                .get('/vinyls/getAll')
                .set('Authorization', `Bearer ${token}`)
                .query({ searchNameTerm: 'First' });

            assert.equal(res.status, 200);
            assert.equal(res.body.totalCount, 1);
            assert.equal(res.body.items[0].name, 'First test vinyl');
        });

        it('Returns filtered by AuthorName list vinyls, authorisation request', async () => {
            const res = await request(app.getHttpServer())
                .get('/vinyls/getAll')
                .set('Authorization', `Bearer ${token}`)
                .query({ searchAuthorTerm: 'First' });

            assert.equal(res.status, 200);
            assert.equal(res.body.totalCount, 1);
            assert.equal(res.body.items[0].authorName, 'First Author');
        });
    });

    describe('POST vinyls/admin/create', () => {
        it('Returns id created vinyl records', async () => {
            const payload = {
                price: 999,
                image: 'https://example.com/new-vinyl.jpg',
                name: 'New Vinyl',
                authorName: 'New Author',
                description: 'Some description for created vinyl',
            };

            const res = await request(app.getHttpServer())
                .post('/vinyls/admin/create')
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 201);
            assert.ok(res.body, 'response body should exist');
            assert.ok(res.body.id, 'id should exist');

            const created = await dataSource
                .getRepository(Vinyl)
                .findOne({ where: { id: res.body.id } });

            assert.ok(created, 'vinyl should exist in database');
            assert.equal(created.name, payload.name);
            assert.equal(created.price, payload.price);
        });

        it('Returns validation error', async () => {
            const payload = {
                price: 999,
                image: 'https://example.com/new-vinyl.jpg',
                name: 'N',
                authorName: 'New Author',
                description: 'Some description for created vinyl',
            };

            const res = await request(app.getHttpServer())
                .post('/vinyls/admin/create')
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 400);

            const created = await dataSource
                .getRepository(Vinyl)
                .findOne({ where: { name: payload.name } });

            assert.equal(created, null);
        });

        it('Returns unauthorized error', async () => {
            const res = await request(app.getHttpServer())
                .post('/vinyls/admin/create')
                .send(firstVinylData);

            assert.equal(res.status, 401);
        });

        it('Returns forbidden error', async () => {
            await dataSource
                .getRepository(User)
                .update({ id: testUser.id }, { role: UserRole.USER });

            const res = await request(app.getHttpServer())
                .post('/vinyls/admin/create')
                .set('Authorization', `Bearer ${token}`)
                .send(firstVinylData);

            assert.equal(res.status, 403);
        });
    });

    describe('PATCH vinyls/admin/edit/:id', () => {
        it('Returns 204 status code', async () => {
            await dataSource
                .getRepository(User)
                .update({ id: testUser.id }, { role: UserRole.ADMIN });

            const payload = {
                name: 'Updated Vinyl Name',
                price: 777,
            };

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${secondVinyl.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 204);
            const updated = await dataSource
                .getRepository(Vinyl)
                .findOne({ where: { id: secondVinyl.id } });

            assert.equal(updated?.name, payload.name);
            assert.equal(updated?.price, payload.price);
            assert.equal(updated?.authorName, secondVinyl.authorName);
        });

        it('Returns validation error', async () => {
            const payload = {
                name: 'Updated Vinyl Name',
                price: -1,
            };

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${secondVinyl.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 400);
        });

        it('Returns not found error', async () => {
            const id = '1111';
            const payload = {
                name: 'Updated Vinyl Name',
                price: 777,
            };

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${id}`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 404);
        });

        it('Returns unauthorized error', async () => {
            const payload = {
                name: 'Updated Vinyl Name',
                price: 777,
            };

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${secondVinyl.id}`)
                .send(payload);

            assert.equal(res.status, 401);
        });

        it('Returns forbidden error', async () => {
            await dataSource
                .getRepository(User)
                .update({ id: testUser.id }, { role: UserRole.USER });

            const payload = {
                name: 'Updated Vinyl Name',
                price: 777,
            };

            const res = await request(app.getHttpServer())
                .patch(`/vinyls/admin/edit/${secondVinyl.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send(payload);

            assert.equal(res.status, 403);
        });
    });

    describe('DELETE vinyls/admin/delete/:id', () => {
        it('Returns 204 status code', async () => {
            await dataSource
                .getRepository(User)
                .update({ id: testUser.id }, { role: UserRole.ADMIN });

            const res = await request(app.getHttpServer())
                .delete(`/vinyls/admin/delete/${firstVinyl.id}`)
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 204);

            const deleted = await dataSource
                .getRepository(Vinyl)
                .findOne({ where: { id: firstVinyl.id } });

            assert.equal(deleted, null);
        });

        it('Returns not found error', async () => {
            const id = '1111';

            const res = await request(app.getHttpServer())
                .delete(`/vinyls/admin/delete/${id}`)
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 404);
        });

        it('Returns unauthorized error', async () => {
            const res = await request(app.getHttpServer()).delete(
                `/vinyls/admin/delete/${firstVinyl.id}`
            );

            assert.equal(res.status, 401);
        });

        it('Returns forbidden error', async () => {
            await dataSource
                .getRepository(User)
                .update({ id: testUser.id }, { role: UserRole.USER });

            const res = await request(app.getHttpServer())
                .delete(`/vinyls/admin/delete/${firstVinyl.id}`)
                .set('Authorization', `Bearer ${token}`);

            assert.equal(res.status, 403);
        });
    });
});
