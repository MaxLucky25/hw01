import { DataSource } from 'typeorm';
import { DbConfig } from '../db.env.validation.js';

const db = DbConfig();

export default new DataSource({
    type: 'mysql',
    host: db.host,
    port: db.port,
    username: db.username,
    password: db.password,
    database: db.database,
    entities: [],
    migrations: [],
    synchronize: true,
    ssl: {
        rejectUnauthorized: false,
    },
});
