import {
    Body,
    Controller,
    Get,
    Inject,
    NotFoundException,
    ParseArrayPipe,
    Post,
    Query,
    UsePipes,
    ValidationPipe,
    ValidationError,
    BadRequestException,
} from '@nestjs/common';
import { IMentorCRUD, mentorCRUD } from './mentor.interfaces';
import {
    FilterDTO,
    MentorByConditionService,
} from './service/mentor-conditional.service';
import { ValidatorErrorException } from '@/base/exception/validator-error-exception';

@Controller('mentors')
@UsePipes(
    new ValidationPipe({
        exceptionFactory(errObjs) {
            const newErrObjs = errObjs.reduce((currErrStrArr, errObj) => {
                const newErrArr = [];
                for (const key in errObj.constraints) {
                    newErrArr.push(`${errObj.constraints[key]}`);
                }
                return currErrStrArr.concat(newErrArr);
            }, [] as string[]);
            throw new ValidatorErrorException(newErrObjs);
        },
        transform: true,
        enableDebugMessages: true,
        // disableErrorMessages: false,
        // skipUndefinedProperties: true,
    })
)
export class MentorControllerPublic {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: IMentorCRUD,
        // @Inject(MentorByConditionService)
        private readonly mentorByCondition: MentorByConditionService
    ) {}

    @Get('/brief-info')
    getMentorCardInfoByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
            })
        )
        ids: number[]
    ) {
        return this.mentorInfoCRUDService.getMentorBriefInfo(ids);
    }

    @Post('/detail-info')
    getDetailedMentorByID() {
        throw new NotFoundException('unfinished api!');
    }

    @Get('/filters')
    getFiltersByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
            })
        )
        ids: number[]
    ) {
        return this.mentorByCondition.getFiltersByMentorIDs(ids);
    }

    @Get('/filtered')
    getMentorsByFilters(
        @Body()
        filters: FilterDTO
    ) {
        console.log('lalala');

        return this.mentorByCondition.getMentorsByFilters(filters);
    }
}

export class MentorControllerPrivate {}
