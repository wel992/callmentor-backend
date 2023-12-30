import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Min, IsInt, IsOptional } from 'class-validator';

export class PaginateArgs {
    @ApiProperty({ type: 'number', description: 'Page number when paginating' })
    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    page?: number = 1;

    @ApiProperty({ type: 'number', description: 'How many items when paginating' })
    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    size?: number = 100;
}

export class PaginatedFormat<T> {
    data: T;
    meta: {
        page?: number;
        size?: number;
    };
}
