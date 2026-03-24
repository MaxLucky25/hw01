import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { validationPipeSetup } from './config/validation-pipe.setup.js';
import { swaggerConfig } from './config/swagger.config.js';
import { ConfigService } from '@nestjs/config';
import { AppLogger } from './core/logger/logger.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, { rawBody: true });

    validationPipeSetup(app);
    swaggerConfig(app);

    const config = app.get(ConfigService);
    const logger = app.get(AppLogger);

    const port = config.get('app.port');
    const nodeEnv = config.get('app.env');

    await app.listen(port);
    logger.info(`Server started on port ${port} in ${nodeEnv} environment`);
}

bootstrap();
