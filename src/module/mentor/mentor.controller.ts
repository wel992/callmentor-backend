import {
    BadRequestException,
    Body,
    Controller,
    ForbiddenException,
    Get,
    Inject,
    NotFoundException,
    Param,
    ParseArrayPipe,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { mentorCRUD } from './mentor.interfaces';
import { MentorFilterService } from './service/mentor-filter.service';
import { MentorSearchingService } from './service/mentor-search.service';
import { mentorCRUDService } from './service/mentor-crud.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { ServiceService } from './service/service.service';
import { TimeslotService } from './service/timeslot.service';
import { CurrentUserType } from '@/decorators/currentUserType';
import { MentorStatusService } from './service/mentorStatus.service';
import { ApiTags } from '@nestjs/swagger';
import ApiDocumentation from '@/base/decorator/controller-with-api-response.decorator';
import { MentorRetDTO, CURDArgDTO } from './dto/mentor-crud.dto';
import { FilterRetDTO, FilterArgsDTO } from './dto/mentor-filter.dto';
import { SearchArgDTO } from './dto/mentor-search.dto';
import { PaginateArgs } from '../../base/dto/pagination.dto';
// import { ApiResponse, getSchemaPath } from '@nestjs/swagger';
// import { OKResponse } from '@/base/interceptor/common-response.interceptor';
// import { paginate } from 'nestjs-paginate';
// import { ApiExtraModels } from '@nestjs/swagger';
// import { OKResponse } from '@/base/interceptor/common-response.interceptor';

@ApiTags('Mentor APIs')
@Controller('mentors')
export class MentorControllerPublic {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: mentorCRUDService,

        private readonly mentorByCondition: MentorFilterService,

        private readonly mentorSearching: MentorSearchingService,

        private readonly serviceService: ServiceService,

        private readonly timeslotService: TimeslotService,

        private readonly mentorStatusService: MentorStatusService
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
                    return new BadRequestException('Array format is not allowed!');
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
                    return new BadRequestException('Array format is not allowed!');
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
                'Maximum price(index:1) should be larger than Minimum price(index:0)!'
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

    @Get('/statuses')
    async getMentorStatuses() {
        return await this.mentorStatusService.getMentorStatuses();
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/self')
    async getMentorSelf(@CurrentUser() user: CurrentUserType) {
        return await this.mentorInfoCRUDService.getMentor(user.mentorId, true);
    }

    /**
     * Get Mentor By ID
     * @param id
     * @returns
     */
    @Get('/:id')
    async getMentor(@Param('id') id: number) {
        return await this.mentorInfoCRUDService.getMentor(id);
    }

    /**
     * Add a Mentor
     * @param body
     * @param user
     * @returns
     */
    @UseGuards(AuthGuard('jwt'))
    @Post('')
    public async save(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (body.userId !== user.id) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.mentorInfoCRUDService.saveMentor(user, body);
    }

    // ------------------------- Service Operation for Mentors ---------------------------

    @Get('/services/:id')
    async getServices(@Param('id') id: number) {
        return await this.serviceService.getServicesByMentorId(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/service')
    public async saveService(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (!user.mentorId || body.mentorId !== user.mentorId) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.serviceService.saveService(body);
    }

    // ------------------------- TimeSlot Operation for Mentors ---------------------------

    @Get('/timeslots/:id')
    async getTimeslots(@Param('id') id: number) {
        return await this.timeslotService.getTimeslotsByMentorId(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/timeslot')
    public async saveTimeslot(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (!user.mentorId || body.mentorId !== user.mentorId) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.timeslotService.saveTimeslot(body);
    }
}

export class MentorControllerPrivate {}
