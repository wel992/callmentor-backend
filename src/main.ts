import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';

async function bootstrap() {
    const IS_DEV = true;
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
        .setVersion('1.0')
        .addTag('test')
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('doc', app, document);

    /**
     * Launch
     */
    await app.listen(3000, () => {
        IS_DEV && Logger.log(`Env Now: ${process.env.NODE_ENV}`, 'NestApplication');
        IS_DEV && Logger.log('Listening on port 3000!', 'NestApplication');
    });
}
bootstrap();
