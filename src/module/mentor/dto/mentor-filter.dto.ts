import { IsArray, IsInt, IsPositive, ArrayMaxSize, Min } from 'class-validator';
import { FilterData } from '../mentor.interfaces';
import { PaginateArgs } from '../../../base/dto/pagination.dto';

export class FilterArgsDTO extends PaginateArgs {
    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    ids: number[] = [];

    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    readonly serviceTypes: number[];

    @IsArray()
    @ArrayMaxSize(2)
    @IsInt({ each: true })
    @Min(0, { each: true })
    readonly priceRange: [number, number];

    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    readonly locations: number[];

    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    readonly industries: number[];
}

export class FilterRetDTO {
    serviceTypes?: FilterData[];
    priceRange?: number[];
    locations?: FilterData[];
    industries?: FilterData[];
}
