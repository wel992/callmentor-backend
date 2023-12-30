import { Mentor } from '@/entity/mentor.entity';
import { removeObjectArrDuplicates } from '@/util';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import { MentorRetDTO } from '../dto/mentor-crud.dto';
import { FilterRetDTO, FilterArgsDTO } from '../dto/mentor-filter.dto';
import { PaginatedFormat } from '../../../base/dto/pagination.dto';
@Injectable()
export class MentorFilterService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    /**
     * Get Filters By Mentor Ids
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
                where: { id: mentorIDs.length !== 0 ? In(mentorIDs) : In([]) },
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
                    ? [{ id: location['id'], prompt: location['city'] }]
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
                        ...lastObj.priceRange.map(price => parseFloat(price.toString())),
                        ...services.map(({ price }) => parseFloat(price.toString())),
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

        // Get max price and min price, and put them into an array which length <= 2
        if (retFilters.priceRange.length > 1) {
            const sortedPriceRange = retFilters.priceRange.sort((p1, p2) => p1 - p2);
            retFilters.priceRange = [
                sortedPriceRange[0],
                sortedPriceRange[sortedPriceRange.length - 1],
            ];
        } else if (retFilters.priceRange.length === 1) {
            retFilters.priceRange = [retFilters.priceRange[0]];
        } else {
            retFilters.priceRange = [];
        }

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
     * @param mentorIds
     * @param filterIds 4 kinds of FilterArgs
     * @returns MentorInfo
     */
    async getFilteredMentorsByFilterIdsAndMentorIds(
        filterIds: FilterArgsDTO
    ): Promise<PaginatedFormat<MentorRetDTO[]>> {
        const {
            page,
            size,
            ids: mentorIds,
            industries,
            locations,
            serviceTypes,
            priceRange,
        } = filterIds;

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
                    // 空id数组默认不搜索任何mentor
                    id: In(mentorIds),
                    field: industries.length !== 0 ? { id: In(industries) } : undefined,
                    service: {
                        serviceType:
                            serviceTypes.length !== 0 ? In(serviceTypes) : undefined,
                        price:
                            priceRange.length === 2
                                ? Between(priceRange[0], priceRange[1])
                                : priceRange.length === 1
                                  ? priceRange[0]
                                  : undefined,
                    },
                    location: locations.length !== 0 ? { id: In(locations) } : undefined,
                },
                order: { id: 'ASC' },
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
