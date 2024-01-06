import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@/module/user/user.module';
import { AuthModule } from '@/module/auth/auth.module';
import { OrderModule } from '@/module/order/order.module';
import { envConfigObj } from '@/config';
import { MentorModule } from '@/module/mentor/mentor.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { GeneralEntityModule } from './module/generalEntity/generalEntity.module';
import { FileModule } from './module/file/file.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ConfigModule } from '@nestjs/config';
import { GoogleModule } from './module/google/google.module';
import { ZoomModule } from './module/zoom/zoom.module';
import { MeetingModule } from './module/meeting/meeting.module';

@Module({
    imports: [
        /**
         * Feature Modules below:
         */
        UserModule,
        AuthModule,
        OrderModule,
        MentorModule,
        MeetingModule,

        /**
         * Config Global Registration:
         */
        ConfigModule.forRoot({
            load: [envConfigObj],
            isGlobal: true,
        }),

        /**
         * TypeOrm Global Registration with the first MySQL Data Source
         */
        ...envConfigObj()?.mysql.map(config => TypeOrmModule.forRoot(config)),

        /**
         * Global Modules Registration
         */
        JwtModule.register(envConfigObj().jwt),
        MailerModule.forRoot(envConfigObj().email),
        GeneralEntityModule,
        FileModule,
        ServeStaticModule.forRoot({
            serveRoot: '/',
            rootPath: join(__dirname, '..', 'frontend'),
            serveStaticOptions: {
                dotfiles: 'ignore',
            },
        }),
        ServeStaticModule.forRoot({
            serveRoot: '/uploads',
            rootPath: join(__dirname, '..', 'uploads'),
            serveStaticOptions: {
                dotfiles: 'ignore',
            },
        }),
        GoogleModule,
        ZoomModule,
    ],
    providers: [],
})
export class AppModule {}
