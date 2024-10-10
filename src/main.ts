import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import { envConfigObj } from './config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        logger: ['log', 'debug', 'error', 'warn'],
    });

    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('hbs');

    /**
     * Cors Configuration
     */
    app.enableCors({ origin: envConfigObj().general.frontendHost });

    /**
     * Swagger Configuration
     */
    const config = new DocumentBuilder()
        .setTitle('CallMentor')
        .setDescription('Call Mentor API Description')
        .setVersion('0.0.1')
        .addTag('test')
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('doc', app, document);

    /**
     * Launch
     */
    const port = process.env.PORT || 3000;
    await app.listen(port, () => {
        Logger.log(`Listening on port ${port}!`, 'NestApplication');
    });
}
bootstrap();
