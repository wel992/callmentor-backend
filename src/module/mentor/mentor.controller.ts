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
import { FilterArgsDTO, SearchDTO } from './mentor.dto';
import { MentorFilterService } from './service/mentor-filter.service';
import { MentorSearchingService } from './service/mentor-search.service';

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

    @Get('/filtered')
    async getMentorsByFilters(
        @Body()
        filters: FilterArgsDTO
    ) {
        return await this.mentorByCondition.getMentorsByFilters(filters);
    }

    @Get('/search')
    async getMentorsBySearchStringAndDateRange(@Body() searchDTO: SearchDTO) {
        return await this.mentorSearching.getMentorsBySearchStringAndDateRange(searchDTO);
    }
}

export class MentorControllerPrivate {}
