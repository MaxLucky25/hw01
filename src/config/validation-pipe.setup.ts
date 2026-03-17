import { type INestApplication, ValidationPipe } from '@nestjs/common';

export function validationPipeSetup(app: INestApplication) {
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
            forbidNonWhitelisted: true,
        })
    );
}
