import { config } from 'dotenv';
import path from 'node:path';

const envFile = `.env.${process.env.NODE_ENV ?? 'testing'}`;

config({ path: path.resolve(process.cwd(), envFile) });
