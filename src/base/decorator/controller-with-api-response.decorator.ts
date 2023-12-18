/* eslint-disable @typescript-eslint/ban-types */

import { applyDecorators } from '@nestjs/common';
import {
    ApiBody,
    ApiBodyOptions,
    ApiExtraModels,
    ApiOperation,
    ApiOperationOptions,
    ApiQuery,
    ApiQueryOptions,
    ApiResponse,
    getSchemaPath,
} from '@nestjs/swagger';
import { Ok } from '../interceptor/common-response.interceptor';
import {
    ReferenceObject,
    SchemaObject,
} from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { PaginateArgs } from '@/module/mentor/mentor.dto';
import {
    HttpExceptionRet,
    OtherInternalErrorExceptionRet,
} from '../exception/interface/ErrorResponse';

type PickedApiOperation = Pick<ApiOperationOptions, 'summary' | 'description'>;

type CustomApiOkResponseModel = {
    responseModel: Function;
    responseDesc: string;
    isResponseModelArray: boolean;
};

type CustomApiExceptionModel = {
    http4xxDesc: string;
    http5xxDesc: string;
};

type IApiDocumentation = Partial<
    PickedApiOperation &
        CustomApiOkResponseModel & {
            queries: ApiQueryOptions[];
        } & CustomApiExceptionModel & {
            extraModels: Function[];
        } & {
            bodies: ApiBodyOptions[];
        }
>;

export const ApiDocumentation = ({
    summary = '',
    description = '',
    queries = [],
    bodies = [],
    responseDesc = '',
    responseModel = Object,
    extraModels = [],
    isResponseModelArray = false,
    http4xxDesc = '',
    http5xxDesc = '',
}: IApiDocumentation) => {
    const responseBaseModel = Ok;
    const actualDataType = isResponseModelArray ? 'array' : 'obj';

    const actualOkSchema: Record<string, SchemaObject & Partial<ReferenceObject>> = {
        array: {
            allOf: [
                { $ref: getSchemaPath(responseBaseModel) },
                {
                    properties: {
                        data: {
                            allOf: [
                                {
                                    properties: {
                                        data: {
                                            type: 'array',
                                            items: { $ref: getSchemaPath(responseModel) },
                                        },
                                    },
                                },
                                { $ref: getSchemaPath(PaginateArgs) },
                            ],
                        },
                    },
                },
            ],
        },
        obj: {
            allOf: [
                { $ref: getSchemaPath(responseBaseModel) },
                {
                    properties: {
                        data: {
                            $ref: getSchemaPath(responseModel),
                        },
                    },
                },
            ],
        },
    };

    const actual4XXSchema: SchemaObject & Partial<ReferenceObject> = {
        allOf: [{ $ref: getSchemaPath(HttpExceptionRet) }],
    };

    const actual5XXSchema: SchemaObject & Partial<ReferenceObject> = {
        allOf: [{ $ref: getSchemaPath(OtherInternalErrorExceptionRet) }],
    };

    return applyDecorators(
        ApiOperation({
            summary,
            description,
        }),
        ApiExtraModels(
            responseBaseModel,
            ...extraModels,
            PaginateArgs,
            responseModel,
            HttpExceptionRet,
            OtherInternalErrorExceptionRet
        ),
        ApiResponse({
            status: 200,
            description: responseDesc,
            schema: actualOkSchema[actualDataType],
        }),
        ApiResponse({
            status: '4XX',
            description: http4xxDesc,
            schema: actual4XXSchema,
        }),
        ApiResponse({
            status: '5XX',
            description: http5xxDesc,
            schema: actual5XXSchema,
        }),
        ...queries.map(args => ApiQuery(args)),
        ...bodies.map(args => ApiBody(args))
    );
};

export default ApiDocumentation;

// type RenameMulti<
//     T,
//     R extends { [K in keyof R]: K extends keyof T ? PropertyKey : 'Error: key not in T' },
// > = { [P in keyof T as P extends keyof R ? R[P] : P]: T[P] };
