import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Inject,
    NotFoundException,
    ParseArrayPipe,
    Post,
    Query,
} from '@nestjs/common';
import { IMentorCRUD, mentorCRUD } from './mentor.interfaces';
import { FilterArgsDTO, SearchArgDTO } from './mentor.dto';
import { MentorFilterService } from './service/mentor-filter.service';
import { MentorSearchingService } from './service/mentor-search.service';
// import { ApiResponse, getSchemaPath } from '@nestjs/swagger';
// import { OKResponse } from '@/base/interceptor/common-response.interceptor';
// import { ApiExtraModels } from '@nestjs/swagger';
// import { OKResponse } from '@/base/interceptor/common-response.interceptor';

// @ApiExtraModels(OKResponse)
// @ApiResponse({
//     status: 200,
//     schema: {
//         $ref: getSchemaPath(OKResponse),
//     },
// })
@Controller('mentors')
export class MentorControllerPublic {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: IMentorCRUD,

        private readonly mentorByCondition: MentorFilterService,

        private readonly mentorSearching: MentorSearchingService
    ) {}

    /**
     * Get the brief info ( which is usually used on cards)
     * @param ids
     * @returns
     */
    @Get('/brief-info')
    async getMentorCardInfoByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
            })
        )
        ids: number[]
    ) {
        return await this.mentorInfoCRUDService.getMentorBriefInfo(ids);
    }

    @Get('/detail-info')
    async getDetailedMentorByID() {
        throw new NotFoundException('unfinished api!');
    }

    @Get('/filters')
    async getFiltersByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
                exceptionFactory() {
                    return new BadRequestException('Empty array is not allowed!');
                },
            })
        )
        ids: number[]
    ) {
        return await this.mentorByCondition.getFiltersByMentorIDs(ids);
    }

    @Post('/filtered')
    async getMentorsByFilters(
        @Body()
        filters: FilterArgsDTO
    ) {
        return await this.mentorByCondition.getMentorsByFilters(filters);
    }

    @Get('/search')
    async getMentorsBySearchStringAndDateRange(@Query() searchDTO: SearchArgDTO) {
        return await this.mentorSearching.getMentorsBySearchStringAndDateRange(searchDTO);
    }
}

export class MentorControllerPrivate {}
