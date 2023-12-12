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
        return next
            .handle()
            .pipe(
                map(data => ({ code: HttpStatus.OK.toString(), msg: 'Succeed!', data }))
            );
    }
}
