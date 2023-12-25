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
import { Type } from 'class-transformer';
import dayjs from '@/util/dayjs/index';
import { ApiProperty } from '@nestjs/swagger';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function IsValidTimestampSameOrAfterToday(
    validationOptions?: ValidationOptions
): PropertyDecorator {
    return ValidateBy({
        name: 'isValidTimestampSameOrAfterToday',
        validator: {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            validate(timestamp: number, args: ValidationArguments) {
                // determine whether the time passed in is same or after today
                return dayjs(timestamp).isSameOrAfter(dayjs().valueOf() - 3600000);
            },
            defaultMessage: buildMessage(
                eachPrefix => eachPrefix + '$property must be same or after today',
                validationOptions
            ),
        },
    });
}

export class PaginateArgs {
    @ApiProperty({ type: 'number', description: 'Page number when paginating' })
    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    page?: number = 1;

    @ApiProperty({ type: 'number', description: 'How many items when paginating' })
    @Min(1)
    @IsInt()
    @Type(() => Number)
    @IsOptional()
    size?: number = 1000;
}

export class PaginatedFormat<T> {
    data: T;
    meta: PaginateArgs;
}

export class CURDArgDTO extends PaginateArgs {
    ids: number[];
}

export class SearchArgDTO extends PaginateArgs {
    @IsString()
    searchStr: string;

    // @IsValidTimestampSameOrAfterToday()
    @IsInt()
    @IsNumber()
    @Type(() => Number)
    dateRangeFrom: number;

    // @IsValidTimestampSameOrAfterToday()
    @IsInt()
    @IsNumber()
    @Type(() => Number)
    dateRangeTo: number;
}

export class FilterArgsDTO extends PaginateArgs {
    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    ids: number[] = [];

    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    readonly serviceTypes: number[];

    @IsArray()
    @ArrayMaxSize(2)
    @IsInt({ each: true })
    @Min(0, { each: true })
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
        const {
            id,
            jobTitle,
            linkedinUrl,
            entryDate,
            user,
            field,
            company,
            location,
            service,
        } = mentor;
        // console.log(mentor);
        // console.log(
        //     `mentor id: ${mentor.id}`,
        //     mentor.service.map(({ price }) => price)
        // );

        // Set default value for avoiding error when an 'undefined' or 'null' value is deconstructed, and return correct values with no error or exceptions
        // user,field and company could be null, location could be empty array, entryDate could be null
        const safeLinkedinUrl = linkedinUrl ?? '';
        const { firstName = '', lastName = '', avatar } = user ?? {};
        const { location: avatarSrc = '' } = avatar ?? {};

        const { name: jobTitleName = '' } = jobTitle ?? {};
        const { name: fieldName = '' } = field ?? {};
        const { name: companyName = '' } = company ?? {};
        const { city: locationName = '' } = location ?? {};
        let services = service?.map(s => s.serviceType.name) ?? [];
        services = [...new Set(services)];

        return {
            id,
            firstName,
            lastName,
            jobTitle: jobTitleName,
            industry: fieldName,
            company: companyName,
            location: locationName,
            entryDate: entryDate?.getTime(),
            linkedinUrl: safeLinkedinUrl,
            avatarSrc,
            services,
        };
    }

    id?: number;
    firstName?: string;
    lastName?: string;
    jobTitle?: string;
    industry?: string;
    company?: string;
    location?: string;
    entryDate?: number;
    linkedinUrl?: string;
    avatarSrc?: string;

    services?: string[];
}

export interface MentorSaveDTO {
    id: number;
    userId: number;
    firstName: string;
    lastName: string;
    avatarId?: number;
    jobTitleId?: number;
    fieldId?: number;
    companyId?: number;
    locationId?: number;
    entryDate?: Date;
    linkedinUrl?: string;
}
