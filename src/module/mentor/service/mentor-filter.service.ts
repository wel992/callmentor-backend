import { Mentor } from '@/entity/mentor.entity';
import { removeObjectArrDuplicates } from '@/util';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import {
    FilterRetDTO,
    FilterArgsDTO,
    MentorRetDTO,
    PaginatedFormat,
} from '../mentor.dto';
@Injectable()
export class MentorFilterService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    /**
     *
     * @param mentorIDs
     * @returns Filters Object
     */
    async getFiltersByMentorIDs(mentorIDs: number[]): Promise<FilterRetDTO> {
        let mentorEntities: Mentor[] = [];
        try {
            mentorEntities = await this.mentorRepo.find({
                relations: {
                    user: true,
                    location: true,
                    service: { serviceType: true },
                    field: true,
                    company: true,
                },
                where: { id: In(mentorIDs) },
            });
        } catch (error) {
            Logger.error('\n' + error.message, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        const retFilters = mentorEntities.reduce(
            (lastObj, { service: services, location, field }) => {
                // Resolve default or error boundery
                const safeServices = services ?? [];
                const safeField = !!field
                    ? [{ id: field['id'], prompt: field['name'] }]
                    : [];
                const safeLocation = !!location
                    ? [{ id: location['id'], prompt: location['name'] }]
                    : [];

                return {
                    serviceTypes: [
                        ...lastObj.serviceTypes,
                        ...safeServices.map(({ serviceType: { id, name } }) => ({
                            id,
                            prompt: name,
                        })),
                    ],
                    priceRange: [
                        ...lastObj.priceRange,
                        ...services.map(({ price }) => price),
                    ],
                    industries: [...lastObj['industries'], ...safeField],
                    locations: [...lastObj['locations'], ...safeLocation],
                };
            },
            {
                serviceTypes: [],
                priceRange: [],
                industries: [],
                locations: [],
            } as FilterRetDTO
        );

        // Get max price and min price, and put them into a 2-bit tuple
        const sortedPriceRange = retFilters.priceRange.sort();
        retFilters.priceRange = [
            sortedPriceRange[0],
            sortedPriceRange[sortedPriceRange.length - 1],
        ];

        // Remove duplicates and sort them by ids
        retFilters.serviceTypes = removeObjectArrDuplicates(
            retFilters.serviceTypes,
            'id'
        ).sort(({ id: id1 }, { id: id2 }) => id1 - id2);
        retFilters.industries = removeObjectArrDuplicates(
            retFilters.industries,
            'id'
        ).sort(({ id: id1 }, { id: id2 }) => id1 - id2);
        retFilters.locations = removeObjectArrDuplicates(retFilters.locations, 'id').sort(
            ({ id: id1 }, { id: id2 }) => id1 - id2
        );

        return retFilters;
    }

    /**
     * Return Mentors By conditional filters
     * @param filters 4 kinds of FilterArgs
     * @returns MentorInfo
     */
    async getMentorsByFilters(
        filters: FilterArgsDTO
    ): Promise<PaginatedFormat<MentorRetDTO[]>> {
        const {
            page = 1,
            size = 5,
            industries,
            locations,
            serviceTypes,
            priceRange,
        } = filters;

        // Get data from database;
        let mentorEntities: Mentor[] = [];
        try {
            mentorEntities = await this.mentorRepo.find({
                relations: {
                    user: true,
                    location: true,
                    service: { serviceType: true },
                    field: true,
                    company: true,
                },
                where: {
                    field: industries.length !== 0 ? { id: In(industries) } : false,
                    service: {
                        serviceType: serviceTypes.length !== 0 ? In(serviceTypes) : false,
                        price: Between(priceRange[0], priceRange[1]),
                    },
                    location: locations.length !== 0 ? { id: In(locations) } : false,
                },
                skip: (page - 1) * size,
                take: size,
            });
        } catch (error) {
            Logger.error('\n' + error.message, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        // Remove Duplicates and product the return mentor objects Array
        const retPaginatedMentorsObj = {
            data: mentorEntities.map(mentor =>
                MentorRetDTO.convertMentorEntityToReturnDTO(mentor)
            ),
            meta: {
                page,
                size,
            },
        };

        return retPaginatedMentorsObj;
    }
}
