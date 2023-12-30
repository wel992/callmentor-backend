import { Module, ValidationPipe } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '@/module/user/user.module';
import { AuthModule } from '@/module/auth/auth.module';
import { OrderModule } from '@/module/order/order.module';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { GlobalGuard } from './base/guard/global.guard';
import {
    CustomHttpExceptionFilter,
    CustomOtherErrorFilter,
} from '@/base/exception/filter/custom-http-exception/custom-http-exception.filter';
import { CommonResInterceptor } from '@/base/interceptor/common-response.interceptor';
import { envConfigObj } from '@/config';
import { MentorModule } from '@/module/mentor/mentor.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { FormBuilderModule } from './module/formBuilder/formBuilder.module';
import { FileModule } from './module/file/file.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ConfigModule } from '@nestjs/config';
import { ValidatorErrorExceptionFilter } from '@/base/exception/filter/validator-error-exception/validator-error-exception.filter';
import { ValidatorErrorException } from '@/base/exception/validator-error-exception';
import { GoogleModule } from './module/google/google.module';
import { ZoomModule } from './module/zoom/zoom.module';
import { MeetingModule } from './module/meeting/meeting.module';

/**
 * Module按照业务（功能）模块分，需要什么业务建什么模块，
 * 不按照数据库或者领域模块分，数据库划分靠entity
 *
 * TODO:
 *  1. Interceptor: 可拦截 200 OK 返回结果，或者做logger等
 *  2. Filter： 拦截其他300重定向,以及400 500错误返回结果 (已完成)
 *  3. Guard： 拦截权限 （还有一些模板代码未完成）
 *  4. Pipe： 拦截处理Controller入参，安装validator
 *  5. configModule：统一的nestjs config方式，底层是dotenv
 *  其中：Interceptor和Pipe等纯函数，官方建议使用Rxjs
 */
// console.log(envConfigObj().mysql);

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
        FormBuilderModule,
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
    providers: [
        {
            provide: APP_GUARD,
            useClass: GlobalGuard,
        },
        // {
        //     /**
        //      *  抓取错误范围大（基类父类）的先注册
        //      *  @see https://juejin.cn/post/6933414586498580494#heading-11
        //      */
        //     provide: APP_FILTER,
        //     useClass: CustomOtherErrorFilter,
        // },
        // {
        //     provide: APP_FILTER,
        //     useClass: CustomHttpExceptionFilter,
        // },
        // {
        //     provide: APP_FILTER,
        //     useClass: ValidatorErrorExceptionFilter,
        // },
        {
            provide: APP_INTERCEPTOR,
            useClass: CommonResInterceptor,
        },
        {
            provide: APP_PIPE,
            useFactory: () =>
                new ValidationPipe({
                    exceptionFactory(errObjs) {
                        console.log('errObjs', errObjs);
                        return new ValidatorErrorException(
                            errObjs.reduce((currErrStrArr, errObj) => {
                                return currErrStrArr.concat(
                                    Object.values(errObj.constraints)
                                );
                            }, [] as string[])
                        );
                    },
                    transform: true,
                    enableDebugMessages: true,
                }),
        },
    ],
})
export class AppModule {}
