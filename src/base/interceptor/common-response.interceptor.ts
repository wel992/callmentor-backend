import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpStatus,
} from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Paginated } from 'nestjs-paginate';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export class OKResponseStandardFormat {
    @ApiProperty({ type: 'number', default: 200 })
    code?: string;

    @ApiProperty({ type: 'string', default: 'Succeed!' })
    msg?: string;
}

export class Ok extends OKResponseStandardFormat {}

export type PaginatedArrayDataType<T = object> = Paginated<T>;

export type ObjectDataType = { data?: object };

export type ArrayOKResponse = PaginatedArrayDataType & OKResponseStandardFormat;
export type ObjectOKResponse = ObjectDataType & OKResponseStandardFormat;

export type OKResponse = ObjectOKResponse | ArrayOKResponse;

@Injectable()
export class CommonResInterceptor implements NestInterceptor<ObjectDataType, OKResponse> {
    intercept(
        context: ExecutionContext,
        next: CallHandler<ObjectDataType>
    ): Observable<OKResponse> | Promise<Observable<OKResponse>> {
        return next.handle().pipe(
            map(retObj => ({
                code: HttpStatus.OK.toString(),
                msg: 'Succeed!',
                data: retObj,
            }))
        );
    }
}
// @Injectable()
// export class CommonResInterceptor
//     implements NestInterceptor<PaginatedArrayDataType | ObjectDataType, OKResponse>
// {
//     intercept(
//         context: ExecutionContext,
//         next: CallHandler<PaginatedArrayDataType | ObjectDataType>
//     ): Observable<OKResponse> | Promise<Observable<OKResponse>> {
//         // The following code may be used for loading private files in the future

//         // const request = context.switchToHttp().getRequest();
//         // const isGetRequest = request.method === 'GET';
//         // const requestURl = request.path;
//         // const excludePaths = ['/file'];

//         // if (isGetRequest && excludePaths.some(url => requestURl.includes(url))) {
//         //     return next.handle();
//         // }
//         return next.handle().pipe(
//             map(retObj => ({
//                 code: HttpStatus.OK.toString(),
//                 msg: 'Succeed!',
//                 data: retObj.hasOwnProperty('meta') ? retObj.data : retObj, // 如果普通对象（没有套用paginate）内部有meta属性，则此方法无法准确判断返回值，应暂时尽量避免meta同名字段
//                 meta: retObj.hasOwnProperty('meta') ? retObj['meta'] : {},
//                 link: retObj.hasOwnProperty('links') ? retObj['links'] : {},
//             }))
//         );
//     }
// }
