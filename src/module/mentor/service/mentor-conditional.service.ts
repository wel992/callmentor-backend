/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable } from '@nestjs/common';
import { IsArray, IsNotEmpty, Length } from 'class-validator';

@Injectable()
export class MentorByConditionService {
    getFiltersByMentorIDs(mentorIDs: number[]): Partial<FilterDTO> {
        return {
            serviceTypes: ['interview'],
        };
    }
    getMentorsByFilters(filters: FilterDTO): number[] {
        return [1, 2];
    }
}

export class FilterDTO {
    @IsArray()
    @Length(0)
    readonly serviceTypes?: string[];

    @IsArray()
    // @Length(0)
    readonly priceRange?: [number, number];

    @IsArray()
    @Length(0)
    readonly locations?: string[];

    @IsArray()
    @Length(0)
    readonly industries?: string[];
}
