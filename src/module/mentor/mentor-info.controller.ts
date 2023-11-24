import {
    BadRequestException,
    Controller,
    Get,
    Inject,
    Logger,
    ParseArrayPipe,
    Post,
    Query,
} from '@nestjs/common';
import { IMentorCRUD, mentorCRUD } from './mentor.interfaces';
// import { CreateMentorInfoDto } from './dto/create-mentor-info.dto';
// import { UpdateMentorInfoDto } from './dto/update-mentor-info.dto';
// import { MentorInfoService } from './mentor-info.service';

@Controller('mentors')
export class MentorInfoController {
    constructor(
        @Inject(mentorCRUD)
        private readonly mentorInfoCRUDService: IMentorCRUD
    ) {}

    @Get('/brief-info')
    getMentorCardInfoByMentorIDs(
        @Query(
            'id',
            new ParseArrayPipe({
                items: String,
                exceptionFactory: err => {
                    throw new BadRequestException('lululala');
                },
            })
        )
        ids: string[]
    ) {
        return this.mentorInfoCRUDService.getMentorBriefInfo(ids);
    }

    @Post('/detail-info')
    getDetailedMentorByID() {
        throw new BadRequestException();
    }

    @Post('/service-types')
    getServiceTypesByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/price-range')
    getPriceRangeByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/locations')
    getLocationsByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/industries')
    getIndustriesByMentorIDs() {
        throw new BadRequestException();
    }
}
