import { BadRequestException, Controller, Post } from '@nestjs/common';
import { mentorCRUD } from './mentor.interfaces';
// import { CreateMentorInfoDto } from './dto/create-mentor-info.dto';
// import { UpdateMentorInfoDto } from './dto/update-mentor-info.dto';
// import { MentorInfoService } from './mentor-info.service';

@Controller('mentor')
export class MentorInfoController {
    constructor() {}
    // constructor(private readonly mentorInfoCRUDService: mentorCRUD) {}

    @Post('/get-cards')
    getMentorCardInfoByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/get-service-types')
    getServiceTypesByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/get-detail')
    getDetailedMentorByID() {
        throw new BadRequestException();
    }

    @Post('/get-price-range')
    getPriceRangeByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/get-locations')
    getLocationsByMentorIDs() {
        throw new BadRequestException();
    }

    @Post('/get-industries')
    getIndustriesByMentorIDs() {
        throw new BadRequestException();
    }
}
