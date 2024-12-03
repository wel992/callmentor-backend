import { Injectable, Logger, Module, OnApplicationBootstrap } from '@nestjs/common';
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
import { GoogleDriveService } from './module/google/googleDrive.service';
import { OrderService } from './module/order/order.service';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerModule } from './module/scheduler/scheduler.module';
import { SearchModule } from './module/search/search.module';
import { MentorModule } from './module/mentor/mentor.module';
import { SchedulerOnDemandModule } from './module/schedulerOnDemand/schedulerOnDemand.module';
import { APP_FILTER } from '@nestjs/core';
import { NotFoundExceptionFilter } from './notFoundExceptionFilter';
import { GoogleCalendarModule } from './module/oauthCalendar/googleOauthCalendar.module';

@Injectable()
export class StartupService implements OnApplicationBootstrap {
    private readonly logger = new Logger(StartupService.name);
    constructor(
        private googleDriveService: GoogleDriveService,
        private orderService: OrderService
    ) {}
    async onApplicationBootstrap() {
        //Do it only on the production server.
        if (envConfigObj().workingEnvironment == 'production') {
            const orderList = await this.orderService.getAll();
            orderList.forEach(order => {
                this.googleDriveService.removeGlobalAccess(order.googleDriveFolderId);
                this.logger.log('Remove public access for ' + order.googleDriveFolderId);
            });
        }
    }
}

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
            serveRoot: '/mentor-quiz',
            rootPath: join(__dirname, '..', 'mentorQuiz'),
            serveStaticOptions: {
                dotfiles: 'ignore',
            },
        }),
        ServeStaticModule.forRoot({
            serveRoot: '/.well-known',
            rootPath: join(__dirname, '..', 'well-known'),
            serveStaticOptions: {
                dotfiles: 'ignore',
            },
        }),
        // ServeStaticModule.forRoot({
        //     serveRoot: '/uploads',
        //     rootPath: join(__dirname, '..', 'uploads'),
        //     serveStaticOptions: {
        //         dotfiles: 'ignore',
        //     },
        // }),
        GoogleModule,
        ZoomModule,
        StripeModule,
        ServiceModule,
        RealtimeModule,
        SearchModule,
        MentorModule,
        GoogleCalendarModule,
        ScheduleModule.forRoot(),
        // SchedulerOnDemandModule,
        //Start scheduler only on production mode.
        ...(envConfigObj().workingEnvironment == 'production' ? [SchedulerModule] : []),
    ],
    providers: [
        StartupService,
        {
            provide: APP_FILTER,
            useClass: NotFoundExceptionFilter,
        },
    ],
})
export class AppModule {}
