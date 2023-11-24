import { Module } from '@nestjs/common';
import { MentorInfoController } from './mentor-info.controller';
import { mentorCRUDService } from './mentor-crud.service';
import { mentorCRUD } from './mentor.interfaces';

@Module({
    controllers: [MentorInfoController],
    providers: [
        {
            provide: mentorCRUD,
            useClass: mentorCRUDService,
        },
    ],
    // exports: [mentorCRUDService],
    // providers: [],
})
export class MentorModule {}
