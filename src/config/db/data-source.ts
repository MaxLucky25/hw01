import './load-env.js';
import { DataSource } from 'typeorm';
import { User } from '../../modules/auth-manage/user/entity/user.entity.js';
import { Vinyl } from '../../modules/vinyls/entity/vinyls.entity.js';
import { Review } from '../../modules/reviews/entity/review.entity.js';
import { Purchase } from '../../modules/purchases/entity/purchase.entity.js';
import { Log } from '../../modules/logs/entity/log.entity.js';
import { getDbEnv } from '../db.env.validation.js';

const db = getDbEnv();

export default new DataSource({
    type: 'mysql',
    host: db.host,
    port: db.port,
    username: db.username,
    password: db.password,
    database: db.database,
    entities: [User, Vinyl, Review, Purchase, Log],
    migrations: ['src/migrations/**/*.ts'],
    synchronize: false,
    ssl: {
        rejectUnauthorized: false,
    },
});
