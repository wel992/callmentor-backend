import {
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
import {
    FilterArgsDTO,
    MentorByConditionService,
} from './service/mentor-conditional.service';

@Controller('mentors')
export class MentorControllerPublic {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: IMentorCRUD,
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
    async getFiltersByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
            })
        )
        ids: number[]
    ) {
        const retData = await this.mentorByCondition.getFiltersByMentorIDs(ids);
        return retData;
    }

    @Get('/filtered')
    async getMentorsByFilters(
        @Body()
        filters: FilterArgsDTO
    ) {
        console.log('lalala');

        return await this.mentorByCondition.getMentorsByFilters(filters);
    }
}

export class MentorControllerPrivate {}
