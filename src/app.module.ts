import { DynamicModule, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from './mysqlDataSource';
import { UserModule } from '@/module/user/user.module';
import { SessionModule } from './module/login/login.module';
import { OrderModule } from './module/order/order.module';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { GlobalGuard } from './base/guard/global.guard';
import { CustomHttpExceptionFilter } from './base/exception-filter/custom-http-exception/custom-http-exception.filter';

const mysqlTypeDynamicOrmModule: DynamicModule = TypeOrmModule.forRoot({
    ...dataSourceOptions,
    autoLoadEntities: true,
});

const jwtModule = JwtModule.register({
    secret: 'string',
    global: true,
    signOptions: {
        expiresIn: '7d',
    },
});

/**
 * Module按照业务（功能）模块分，需要什么业务建什么模块，
 * 不按照数据库或者领域模块分，数据库划分靠entity
 */

/**
 * TODO:
 *  1. Interceptor: 可拦截 200 OK 返回结果，或者做logger等
 *  2. Filter： 拦截其他300重定向,以及400 500错误返回结果
 *  3. Guard： 拦截权限
 *  4. Pipe： 拦截处理Controller入参
 *  其中：Interceptor和Pipe等纯函数，官方建议使用Rxjs
 */
@Module({
    imports: [
        mysqlTypeDynamicOrmModule,
        UserModule,
        SessionModule,
        OrderModule,
        jwtModule,
    ],
    controllers: [],
    providers: [
        {
            provide: APP_GUARD,
            useClass: GlobalGuard,
        },
        {
            provide: APP_FILTER,
            useClass: CustomHttpExceptionFilter,
        },
    ],
})
export class AppModule {}
