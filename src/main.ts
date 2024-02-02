import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import { IS_DEV, envStatus } from '@/config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        // 开启日志级别打印
        logger: IS_DEV ? ['log', 'debug', 'error', 'warn'] : ['error', 'warn'],
    });

    /**
     * Cors Configuration
     */
    app.enableCors();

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
        Logger.log(`Env Now: ${envStatus}`, 'NestApplication');
        Logger.log(`Listening on port ${port}!`, 'NestApplication');
    });
}
bootstrap();
