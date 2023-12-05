import { Mentor } from '@/entity/mentor.entity';
import { removeObjectArrDuplicates } from '@/util';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import { convertUTCToFormatedDateStr } from '../../../util/index';
import { FilterDataDTO, FilterArgsDTO, MentorInfoDTO } from '../mentor.dto';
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
    async getFiltersByMentorIDs(mentorIDs: number[]): Promise<FilterDataDTO> {
        let mentorEntities1: Mentor[] = [];
        try {
            mentorEntities1 = await this.mentorRepo.find({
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

        const retFilters = mentorEntities1.reduce(
            (
                lastObj,
                {
                    service: services,
                    location: locations,
                    field: { id: fieldId = -1, name: fieldName = '' } = {},
                }
            ) => {
                return {
                    serviceTypes: [
                        ...lastObj.serviceTypes,
                        ...services.map(({ serviceType: { id, name } }) => ({
                            id,
                            prompt: name,
                        })),
                    ],
                    priceRange: [
                        ...lastObj.priceRange,
                        ...services.map(({ price }) => price),
                    ],
                    industries: [
                        ...lastObj.industries,
                        { id: fieldId, prompt: fieldName },
                    ],
                    locations: [
                        ...lastObj.locations,
                        ...locations.map(({ id, name }) => ({ id, prompt: name })),
                    ],
                };
            },
            {
                serviceTypes: [],
                priceRange: [],
                industries: [],
                locations: [],
            } as FilterDataDTO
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
    async getMentorsByFilters(filters: FilterArgsDTO): Promise<MentorInfoDTO[]> {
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
                    field: { id: In(filters.industries) },
                    service: {
                        serviceType: In(filters.serviceTypes),
                        price: Between(filters.priceRange[0], filters.priceRange[1]),
                    },
                    location: { id: In(filters.locations) },
                },
            });
        } catch (error) {
            Logger.error('\n' + error.message, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        // Remove Duplicates and product the return mentor objects Array
        const retMentors = mentorEntities.map(mentor =>
            MentorInfoDTO.convertMentorEntityToReturnDTO(mentor)
        );

        return retMentors;
    }
}
