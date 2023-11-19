import { CommonResInterceptor } from './base/interceptor/common-response.interceptor';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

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

    app.useGlobalInterceptors(new CommonResInterceptor<object>());

    /**
     * Launch
     */
    await app.listen(3000);
}
bootstrap();
