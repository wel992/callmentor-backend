import { Module } from '@nestjs/common';
import { MentorControllerPublic } from './mentor.controller';
import { mentorCRUDService } from './service/mentor-crud.service';
import { mentorCRUD } from './mentor.interfaces';
import { MentorByConditionService } from './service/mentor-conditional.service';

@Module({
    controllers: [MentorControllerPublic],
    providers: [
        {
            provide: mentorCRUD,
            useClass: mentorCRUDService,
        },
        MentorByConditionService,
    ],
    exports: [mentorCRUD],
})
export class MentorModule {}
