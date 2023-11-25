/* eslint-disable @typescript-eslint/no-unused-vars */
import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { CommonErrorResponse } from '@/base/exception/interface/ErrorResponse';
import { Response } from 'express';
import { STATUS_CODES } from 'http';
import { ValidatorErrorException } from '@/base/exception/validator-error-exception';

/**
 * 所有aop代码均可能和底层平台（express或fastify挂钩），以下代码使用了express的response对象产生json并返回
 * 如果迁移至fastify，那么需要修改这里
 */
@Catch(ValidatorErrorException)
export class ValidatorErrorExceptionFilter implements ExceptionFilter {
    catch(validatorErrorException: ValidatorErrorException, host: ArgumentsHost) {
        host.switchToHttp()
            .getResponse<Response<CommonErrorResponse>>()
            .status(validatorErrorException.getStatus())
            .json({
                code: validatorErrorException.getStatus().toString(),
                error: STATUS_CODES[validatorErrorException.getStatus()],
                message: validatorErrorException.getResponse()['message'],
            });
    }
}
