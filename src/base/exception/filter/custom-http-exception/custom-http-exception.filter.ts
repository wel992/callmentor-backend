/* eslint-disable @typescript-eslint/no-unused-vars */
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import {
    CommonErrorResponse,
    HttpExceptionRet,
    OtherInternalErrorExceptionRet,
} from '@/base/exception/interface/ErrorResponse';
import { Response } from 'express';
import { STATUS_CODES } from 'http';

/**
 * 所有aop代码均可能和底层平台（express或fastify挂钩），以下代码使用了express的response对象产生json并返回
 * 如果迁移至fastify，那么需要修改这里
 */
@Catch(HttpException)
export class CustomHttpExceptionFilter implements ExceptionFilter {
    catch(httpException: HttpException, host: ArgumentsHost) {
        host.switchToHttp()
            .getResponse<Response<HttpExceptionRet>>()
            .status(httpException.getStatus())
            .json({
                code: httpException.getStatus().toString(),
                error: STATUS_CODES[httpException.getStatus()],
                message: httpException.message,
            });
        console.log(httpException);
        console.log();
    }
}

@Catch(Error)
export class CustomOtherErrorFilter implements ExceptionFilter {
    catch(httpException: HttpException, host: ArgumentsHost) {
        host.switchToHttp()
            .getResponse<Response<OtherInternalErrorExceptionRet>>()
            .status(500)
            .json({
                code: '500',
                error: STATUS_CODES[500],
                message: 'InternalServerErrorException',
            });
        console.log(httpException);
        console.log();
    }
}
