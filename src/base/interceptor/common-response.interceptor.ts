import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

type DataType = object | any[];

export class OKResponse<T> {
    code: string;
    data: T;
    msg?: string;
}

@Injectable()
export class CommonResInterceptor
    implements NestInterceptor<DataType, OKResponse<DataType>>
{
    intercept(
        context: ExecutionContext,
        next: CallHandler<DataType>
    ): Observable<OKResponse<DataType>> | Promise<Observable<OKResponse<DataType>>> {
        // The following code may be used for loading private files in the future

        // const request = context.switchToHttp().getRequest();
        // const isGetRequest = request.method === 'GET';
        // const requestURl = request.path;
        // const excludePaths = ['/file'];

        // if (isGetRequest && excludePaths.some(url => requestURl.includes(url))) {
        //     return next.handle();
        // }
        return next
            .handle()
            .pipe(
                map(data => ({ code: HttpStatus.OK.toString(), msg: 'Succeed!', data }))
            );
    }
}
