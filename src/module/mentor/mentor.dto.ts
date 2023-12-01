import { IsArray, IsInt, IsPositive, ArrayMaxSize } from 'class-validator';

export class FilterArgsDTO {
    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    readonly serviceTypes: number[];

    /**
     * Not ids but actual price ranges
     */
    @IsArray()
    @ArrayMaxSize(2)
    // @IsInt({ each: true })
    @IsPositive({ each: true })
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

export interface FilterData {
    id: number;
    prompt: string;
}

export class FilterDataDTO {
    serviceTypes: FilterData[];
    priceRange: number[];
    locations: FilterData[];
    industries: FilterData[];
}

export class MentorInfoDTO {
    id?: number;

    firstName?: string;

    lastName?: string;

    jobTitle?: string;

    industry?: string;

    company?: string;

    locations?: string[];

    entryDate: string;

    linkedinUrl: string;
}
