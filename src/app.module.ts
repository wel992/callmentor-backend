import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@/module/auth/auth.module';
import { OrderModule } from '@/module/order/order.module';
import { envConfigObj } from '@/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { GeneralEntityModule } from './module/generalEntity/generalEntity.module';
import { FileModule } from './module/file/file.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ConfigModule } from '@nestjs/config';
import { GoogleModule } from './module/google/google.module';
import { ZoomModule } from './module/zoom/zoom.module';
import { MeetingModule } from './module/meeting/meeting.module';
import { StripeModule } from './module/stripe/stripe.module';
import { ServiceModule } from './module/service/service.module';
import { RealtimeModule } from './module/realtime/realtime.module';

@Module({
    imports: [
        /**
         * Feature Modules below:
         */
        AuthModule,
        OrderModule,
        MeetingModule,

        /**
         * Config Global Registration:
         */
        ConfigModule.forRoot({
            load: [envConfigObj],
            isGlobal: true,
        }),

        /**
         * TypeOrm Global Registration with the first Data Source
         */
        ...envConfigObj()?.databases.map(config => TypeOrmModule.forRoot(config)),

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
        StripeModule,
        ServiceModule,
        RealtimeModule,
    ],
    providers: [],
})
export class AppModule {}
