/* eslint-disable @typescript-eslint/no-unused-vars */
import { Location } from '@/entity/location.entity';
import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import { removeObjectArrDuplicates } from '@/util';
import {
    Injectable,
    InternalServerErrorException,
    Logger,
    Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayMaxSize, IsArray, IsInt, IsPositive } from 'class-validator';
import { Between, In, Repository } from 'typeorm';
import { convertUTCToFormatedDateStr } from '../../../util/index';
import { ServiceType } from '../../../entity/service-type.entity';
import { FilterDataDTO, FilterArgsDTO, MentorInfoDTO } from '../mentor.dto';
@Injectable()
export class MentorFilterService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,

        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,

        @InjectRepository(Location)
        private readonly locaRepo: Repository<Location>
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
                    field: { id: fieldId, name: fieldName },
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
        const retMentors = mentorEntities.map(mentor => {
            const {
                id,
                jobTitle = '',
                linkedinUrl = '',
                entryDate,
                user,
                field,
                company,
                location,
            } = mentor;

            // Set default value for avoiding error when an 'undefined' or 'null' value is deconstructed, and return correct values with no error or exceptions
            // user,field and company could be null, location could be empty array, entryDate could be null
            const safeEntryDate = entryDate
                ? convertUTCToFormatedDateStr(entryDate, 'YYYY-MM-DD')
                : '';
            const { firstName = '', lastName = '' } = user ?? {};
            const { name: fieldName = '' } = field ?? {};
            const { name: companyName = '' } = company ?? {};
            const safeLocation = location ? location.map(({ name }) => name) : [];

            return {
                id,
                firstName,
                lastName,
                jobTitle,
                industry: fieldName,
                company: companyName,
                locations: safeLocation,
                entryDate: safeEntryDate,
                linkedinUrl,
            };
        });

        return retMentors;
    }
}
