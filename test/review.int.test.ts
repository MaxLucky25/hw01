import type { INestApplication } from '@nestjs/common';
import { after, before, describe, it } from 'node:test';
import { DataSource } from 'typeorm';
import { User } from '../src/modules/auth-manage/user/entity/user.entity.js';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { AppLogger } from '../src/core/logger/logger.js';
import { LogsService } from '../src/modules/logs/service/logs.service.js';
import { validationPipeSetup } from '../src/config/validation-pipe.setup.js';
import request from 'supertest';
import assert from 'node:assert/strict';
import { Vinyl } from '../src/modules/vinyls/entity/vinyls.entity.js';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard } from '../src/core/guards/admin-guard.js';
import { UserRole } from '../src/modules/auth-manage/user/entity/enum/user-role.enum.js';
import { Review } from '../src/modules/reviews/entity/review.entity.js';

describe('Review controller integration tests', () => {
    let app: INestApplication;
    let dataSource: DataSource;
    let testUser: User;
    let testVinyl: Vinyl;
    let testReview: Review;

    const JwtGuard = AuthGuard('jwt');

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

    const vinylData = {
        price: 100,
        image: 'https://example.com/firs.jpg',
        name: 'First test vinyl',
        authorName: 'First Author',
        description: 'Some description for vinyl',
    };

    before(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(AppLogger)
            .useValue(loggerMock)
            .overrideProvider(LogsService)
            .useValue(logsServiceMock)
            .overrideGuard(JwtGuard as any)
            .useValue({
                canActivate: (context: any) => {
                    const req = context.switchToHttp().getRequest();
                    req.user = {
                        id: testUser.id,
                        role: UserRole.ADMIN,
                        serial: 0,
                    };
                    return true;
                },
            })
            .overrideGuard(AdminGuard)
            .useValue({
                canActivate: () => true,
            })
            .compile();

        app = moduleRef.createNestApplication();
        validationPipeSetup(app);
        await app.init();

        dataSource = app.get(DataSource);
        const userRepo = dataSource.getRepository(User);
        const vinylRepo = dataSource.getRepository(Vinyl);
        const reviewRepo = dataSource.getRepository(Review);

        testUser = await userRepo.save(userData);
        testVinyl = await vinylRepo.save(vinylData);
        testReview = await reviewRepo.save({
            userId: testUser.id,
            vinylId: testVinyl.id,
            score: 4,
            comment: 'Not my favorite',
        });
    });

    after(async () => {
        await dataSource.query('DELETE FROM reviews');
        await dataSource.query('DELETE FROM vinyls');
        await dataSource.query('DELETE FROM users');

        await app.close();
    });

    describe('GET /review/getAll/:id', () => {
        it('Returns 200 status code and paginated list', async () => {
            const res = await request(app.getHttpServer()).get(
                `/review/getAll/${testVinyl.id}`
            );

            assert.equal(res.status, 200);
            assert.equal(res.body.page, 1);
            assert.equal(res.body.pageSize, 10);
            assert.equal(res.body.totalCount, 1);
            assert.ok(Array.isArray(res.body.items));
        });

        it('Returns 400 for invalid query params', async () => {
            const res = await request(app.getHttpServer())
                .get(`/review/getAll/${testVinyl.id}`)
                .query({ pageNumber: 0 });

            assert.equal(res.status, 400);
        });
    });

    describe('POST /review/create/:id', () => {
        it('Returns 201 status code and creates review', async () => {
            const payload = {
                score: 5,
                comment: 'My favorite song',
            };

            const res = await request(app.getHttpServer())
                .post(`/review/create/${testVinyl.id}`)
                .send(payload);

            assert.equal(res.status, 201);

            const review = await dataSource
                .getRepository(Review)
                .findOne({ where: { id: res.body.id } });

            assert.ok(review);
            assert.equal(review.userId, testUser.id);
            assert.equal(review.vinylId, testVinyl.id);
            assert.equal(review.score, payload.score);
            assert.equal(review.comment, payload.comment);
        });

        it('Returns validation error', async () => {
            const payload = {
                score: 5,
                comment: 'x',
            };

            const res = await request(app.getHttpServer())
                .post(`/review/create/${testVinyl.id}`)
                .send(payload);

            assert.equal(res.status, 400);
        });

        it('Returns not found error', async () => {
            const id = '1111';
            const payload = {
                score: 5,
                comment: 'super druper',
            };

            const res = await request(app.getHttpServer())
                .post(`/review/create/${id}`)
                .send(payload);

            assert.equal(res.status, 404);
        });
    });

    describe('DELETE /review/admin/delete/:id', () => {
        it('Returns 404 for non-existent review', async () => {
            const id = '1111';

            const res = await request(app.getHttpServer()).delete(
                `/review/admin/delete/${id}`
            );

            assert.equal(res.status, 404);
        });

        it('Returns 204 status code and removes review', async () => {
            const res = await request(app.getHttpServer()).delete(
                `/review/admin/delete/${testReview.id}`
            );

            assert.equal(res.status, 204);

            const deleted = await dataSource
                .getRepository(Review)
                .findOne({ where: { id: testReview.id } });

            assert.equal(deleted, null);
        });
    });

    it('Creates and deletes review and check averaScore on vinyl records', async () => {
        const vinylRepo = dataSource.getRepository(Vinyl);
        const reviewRepo = dataSource.getRepository(Review);

        const newVinyl = await vinylRepo.save({
            price: 200,
            image: 'https://example.com/vinyl.jpg',
            name: 'New vinyl',
            authorName: 'New Author',
            description: 'New test description',
        });

        const newReview = await reviewRepo.save({
            userId: testUser.id,
            vinylId: newVinyl.id,
            score: 4,
            comment: 'test comment',
        });

        const payload = {
            score: 5,
            comment: 'Second review',
        };

        const createRes = await request(app.getHttpServer())
            .post(`/review/create/${newVinyl.id}`)
            .send(payload);

        assert.equal(createRes.status, 201);

        const vinylAfterCreate = await vinylRepo.findOne({
            where: { id: newVinyl.id },
        });

        assert.ok(vinylAfterCreate);
        assert.equal(Number(vinylAfterCreate.averageScore), 4.5);

        const deleteRes = await request(app.getHttpServer()).delete(
            `/review/admin/delete/${newReview.id}`
        );

        assert.equal(deleteRes.status, 204);

        const vinylAfterDelete = await vinylRepo.findOne({
            where: { id: newVinyl.id },
        });

        assert.ok(vinylAfterDelete);
        assert.equal(Number(vinylAfterDelete.averageScore), 5);

        const createdReview = await reviewRepo.findOne({
            where: { id: createRes.body.id },
        });

        assert.ok(createdReview);

        await reviewRepo.delete(createdReview.id);
        await vinylRepo.delete(newVinyl.id);
    });
});
