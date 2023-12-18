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
import {
    CURDArgDTO,
    FilterArgsDTO,
    FilterRetDTO,
    MentorRetDTO,
    PaginateArgs,
    SearchArgDTO,
} from './mentor.dto';
import { MentorFilterService } from './service/mentor-filter.service';
import { MentorSearchingService } from './service/mentor-search.service';
import { ApiTags } from '@nestjs/swagger';
import ApiDocumentation from '@/base/decorator/controller-with-api-response.decorator';

@ApiTags('Mentor APIs')
@Controller('mentors')
export class MentorControllerPublic {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: IMentorCRUD,

        private readonly mentorByCondition: MentorFilterService,

        private readonly mentorSearching: MentorSearchingService
    ) {}

    @ApiDocumentation({
        summary: 'Get the brief info',
        description: 'Usually used on cards',
        queries: [{ name: 'id', description: 'mentor ids', required: false }],
        responseModel: MentorRetDTO,
        isResponseModelArray: true,
    })
    @Get('/brief-info')
    async getMentorCardInfoByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
                optional: true,
                exceptionFactory() {
                    return new BadRequestException('Empty array is not allowed!');
                },
            })
        )
        ids: number[] = [],
        @Query()
        paginateArgs: PaginateArgs
    ) {
        const curdArg: CURDArgDTO = { ...paginateArgs, ids };

        return await this.mentorInfoCRUDService.getMentorBriefInfo(curdArg);
    }

    @Get('/detail-info')
    async getDetailedMentorByID() {
        throw new NotFoundException('unfinished api!');
    }

    @ApiDocumentation({
        summary: 'Get Filters By Mentor IDs',
        description: 'Usually used on Search Result Page',
        queries: [{ name: 'id', description: 'mentor ids', required: false }],
        responseModel: FilterRetDTO,
    })
    @Get('/filters')
    async getFiltersByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: Number,
                optional: true,
                exceptionFactory() {
                    return new BadRequestException('Empty array is not allowed!');
                },
            })
        )
        ids: number[] = []
    ) {
        return await this.mentorByCondition.getFiltersByMentorIDs(ids);
    }

    @ApiDocumentation({
        summary: 'Get Mentor Info By Filters',
        description: 'Usually used on Search Result Page',
        responseModel: MentorRetDTO,
        isResponseModelArray: true,
    })
    @Post('/filtered')
    async getMentorsByFilters(
        @Body()
        filters: FilterArgsDTO
    ) {
        if (filters.priceRange[0] > filters.priceRange[1])
            throw new BadRequestException(
                'Maximum price(index:1) should be larger than Minimun price(index:0)!'
            );

        return await this.mentorByCondition.getFilteredMentorsByFilterIdsAndMentorIds(
            filters
        );
    }

    @ApiDocumentation({
        summary: 'Get Mentors By Search String And Date Range',
        description: 'Usually use it with Search Bar',
        responseModel: MentorRetDTO,
        isResponseModelArray: true,
    })
    @Get('/search')
    async getMentorsBySearchStringAndDateRange(@Query() searchDTO: SearchArgDTO) {
        return await this.mentorSearching.getMentorsBySearchStringAndDateRange(searchDTO);
    }
}

export class MentorControllerPrivate {}
