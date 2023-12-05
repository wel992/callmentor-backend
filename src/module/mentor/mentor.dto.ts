import { IsArray, IsInt, IsPositive, ArrayMaxSize, IsString } from 'class-validator';
import { FilterData } from './mentor.interfaces';
import { Mentor } from '@/entity/mentor.entity';
import { convertUTCToFormatedDateStr } from '@/util';

export class SearchDTO {
    @IsString()
    searchStr: string;

    @IsArray()
    dateRange: string[];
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

export class FilterDataDTO {
    serviceTypes: FilterData[];
    priceRange: number[];
    locations: FilterData[];
    industries: FilterData[];
}

export class MentorInfoDTO {
    static convertMentorEntityToReturnDTO(mentor: Mentor): MentorInfoDTO {
        {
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
            console.log(mentor);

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
        }
    }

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
