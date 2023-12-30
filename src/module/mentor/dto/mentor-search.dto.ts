import { Type } from 'class-transformer';
import {
    ValidationOptions,
    ValidateBy,
    ValidationArguments,
    buildMessage,
    IsString,
    IsInt,
    IsNumber,
} from 'class-validator';
import dayjs from 'dayjs';
import { PaginateArgs } from '../../../base/dto/pagination.dto';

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
