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
import { IMentorCRUD, mentorCRUD } from './mentor.interfaces';
import { CURDArgDTO, FilterArgsDTO, PaginateArgs, SearchArgDTO } from './mentor.dto';
import { MentorFilterService } from './service/mentor-filter.service';
import { MentorSearchingService } from './service/mentor-search.service';
import { mentorCRUDService } from './service/mentor-crud.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { User } from '@/entity/user.entity';
import { ServiceService } from './service/service.service';
import { TimeslotService } from './service/timeslot.service';
import { CurrentUserType } from '@/decorators/currentUserType';
import { MentorStatusService } from './service/mentorStatus.service';
// import { ApiResponse, getSchemaPath } from '@nestjs/swagger';
// import { OKResponse } from '@/base/interceptor/common-response.interceptor';
// import { paginate } from 'nestjs-paginate';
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
        private readonly mentorInfoCRUDService: mentorCRUDService,

        private readonly mentorByCondition: MentorFilterService,

        private readonly mentorSearching: MentorSearchingService,

        private readonly serviceService: ServiceService,

        private readonly timeslotService: TimeslotService,

        private readonly mentorStatusService: MentorStatusService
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

    @Post('/filtered')
    async getMentorsByFilters(
        @Body()
        filters: FilterArgsDTO
    ) {
        if (filters.priceRange[0] > filters.priceRange[1])
            throw new BadRequestException(
                'Maximum price(index:1) should be larger thaan Minimun price(index:0)!'
            );

        return await this.mentorByCondition.getFilteredMentorsByFilterIdsAndMentorIds(
            filters
        );
    }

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

    @Get('/:id')
    async getMentor(@Param('id') id: number) {
        return await this.mentorInfoCRUDService.getMentor(id);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('')
    public async save(@Body() body: any, @CurrentUser() user: CurrentUserType) {
        if (body.userId !== user.id) {
            throw new ForbiddenException('You do not have access!');
        }
        return this.mentorInfoCRUDService.saveMentor(user, body);
    }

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
