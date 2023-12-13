import {
    IsArray,
    IsInt,
    IsPositive,
    ArrayMaxSize,
    IsString,
    IsNumber,
    ValidationArguments,
    ValidationOptions,
    ValidateBy,
    buildMessage,
    Min,
    IsOptional,
} from 'class-validator';
import { FilterData } from './mentor.interfaces';
import { Mentor } from '@/entity/mentor.entity';
import { convertUTCToFormatedDateStr } from '@/util';
import { Type } from 'class-transformer';
import dayjs from '@/util/dayjs/index';

function IsValidTimestampSameOrAfterToday(
    validationOptions?: ValidationOptions
): PropertyDecorator {
    return ValidateBy({
        name: 'isValidTimestampSameOrAfterToday',
        validator: {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            validate(timestamp: number, args: ValidationArguments) {
                // determine whether the time passed in is same or after today
                return dayjs(timestamp - 3600000).isSameOrAfter(dayjs());
            },
            defaultMessage: buildMessage(
                eachPrefix => eachPrefix + '$property must be same or after today',
                validationOptions
            ),
        },
    });
}

export class PaginateArgs {
    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    page?: number = 1;

    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    size?: number = 20;
}

export class PaginatedFormat<T> {
    data?: T;
    meta?: {
        page?: number;
        size?: number;
    };
    // links:
}

export class SearchArgDTO extends PaginateArgs {
    @IsString()
    searchStr: string;

    @IsValidTimestampSameOrAfterToday()
    @IsInt()
    @IsNumber()
    @Type(() => Number)
    dateRangeFrom: number;

    @IsValidTimestampSameOrAfterToday()
    @IsInt()
    @IsNumber()
    @Type(() => Number)
    dateRangeTo: number;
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

export class FilterRetDTO {
    serviceTypes?: FilterData[];
    priceRange?: number[];
    locations?: FilterData[];
    industries?: FilterData[];
}

export class MentorRetDTO {
    static convertMentorEntityToReturnDTO(mentor: Mentor): MentorRetDTO {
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
            const { name: locationName = '' } = location ?? {};

            return {
                id,
                firstName,
                lastName,
                jobTitle,
                industry: fieldName,
                company: companyName,
                location: locationName,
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

    location?: string;

    entryDate?: string;

    linkedinUrl?: string;
}
