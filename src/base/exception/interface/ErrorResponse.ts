import { ApiProperty } from '@nestjs/swagger';

export interface CommonErrorResponse {
    code: string;
    error: string;
    message: string | object;
}

export class ExceptionRetErrorAndMessage {
    @ApiProperty({ type: 'string', default: 'XXXXXXXX' })
    error: string;

    @ApiProperty({ type: 'string', default: 'XXXXXXXX' })
    message: string;
}

export class HttpExceptionRet extends ExceptionRetErrorAndMessage {
    @ApiProperty({ type: 'string', default: '4XX' })
    code: string;
}
export class OtherInternalErrorExceptionRet extends ExceptionRetErrorAndMessage {
    @ApiProperty({ type: 'string', default: '5XX' })
    code: string;
}
