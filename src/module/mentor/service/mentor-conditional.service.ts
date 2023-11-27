/* eslint-disable @typescript-eslint/no-unused-vars */
import { User } from '@/entity/user.entity';
import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayMaxSize, IsArray, IsInt, IsPositive } from 'class-validator';
import { Repository } from 'typeorm';

@Injectable()
export class MentorByConditionService {
    constructor(
        @Optional()
        @InjectRepository(User)
        private readonly userRepo: Repository<User>
    ) {}

    /**
     * @TODO:
     * Connect user and filters entity and get filters
     * @param mentorIDs
     * @returns Filters Object
     */
    getFiltersByMentorIDs(mentorIDs: number[]): FilterDataDTO {
        return {
            serviceTypes: [{ id: 1, prompt: 'str' }],
            locations: [],
            industries: [],
            priceRange: [1, 3],
        };
    }

    /**
     * Return Mentors By conditional filters
     * @param filters
     * @returns
     */
    getMentorsByFilters(filters: FilterArgsDTO): number[] {
        // const { serviceTypes, priceRange, locations, industries } = filters;
        // this.userRepo.find({ where: [] });
        return [...Object.values(filters)];
    }
}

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

interface FilterData {
    id: number;
    prompt: string;
}
export class FilterDataDTO {
    readonly serviceTypes: FilterData[];
    readonly priceRange: number[];
    readonly locations: FilterData[];
    readonly industries: FilterData[];
}
