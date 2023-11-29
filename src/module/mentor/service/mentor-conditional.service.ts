/* eslint-disable @typescript-eslint/no-unused-vars */
import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import { PartialUser, User } from '@/entity/user.entity';
import { removeObjectArrDuplicates } from '@/util';
import { Injectable, Optional } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayMaxSize, IsArray, IsInt, IsPositive } from 'class-validator';
import { Between, In, Repository } from 'typeorm';
import { Field } from '../../../entity/field.entity';

@Injectable()
export class MentorByConditionService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,

        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    /**
     *
     * @param mentorIDs
     * @returns Filters Object
     */
    async getFiltersByMentorIDs(mentorIDs: number[]): Promise<FilterDataDTO> {
        // SQL Query
        const serviceEntities = await this.serviceRepo.find({
            select: { price: true, serviceType: { id: true, name: true } },
            relations: { serviceType: true },
            where: { mentor: { id: In(mentorIDs) } },
            order: { price: 'asc' },
        });

        // Remove duplicates and Get the service types of these mentors totally
        const retServiceTypes = removeObjectArrDuplicates(
            serviceEntities.map(({ serviceType: { id, name } }) => ({
                id: id,
                prompt: name,
            })),
            'id'
        );

        console.log('retServiceTypes', retServiceTypes);

        // eslint-disable-next-line prettier/prettier
        // PriceRange of these mentors
        const priceRange = [
            serviceEntities[0].price,
            serviceEntities[serviceEntities.length - 1].price,
        ];

        const mentorEntities = await this.mentorRepo.find({
            select: {
                field: { id: true, name: true },
                company: { id: true, name: true },
            },
            relations: { field: true, company: true },
            where: { user: { id: In(mentorIDs) } },
        });

        // Remove duplicates and Get the industries of these mentors totally
        const retIndustries = removeObjectArrDuplicates<FilterData>(
            mentorEntities.map(({ field: { id, name } }) => ({ id, prompt: name })),
            'id'
        );

        console.log('retIndustries', retIndustries);

        return {
            serviceTypes: retServiceTypes,
            priceRange: priceRange,
            industries: retIndustries,
            locations: [],
        };
    }

    /**
     * Return Mentors By conditional filters
     * @param filters
     * @returns
     */
    async getMentorsByFilters(filters: FilterArgsDTO): Promise<number[]> {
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
