import { Module } from '@nestjs/common';
import { MentorControllerPublic } from './mentor.controller';
import { mentorCRUDService } from './service/mentor-crud.service';
import { mentorCRUD } from './mentor.interfaces';
import { MentorFilterService } from './service/mentor-filter.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '@/entity/service.entity';
import { Mentor } from '@/entity/mentor.entity';
import { Location } from '@/entity/location.entity';
import { MentorSearchingService } from './service/mentor-search.service';

@Module({
    imports: [TypeOrmModule.forFeature([Service, Mentor, Location])],
    controllers: [MentorControllerPublic],
    providers: [
        {
            provide: mentorCRUD,
            useClass: mentorCRUDService,
        },
        MentorFilterService,
        MentorSearchingService,
    ],
    exports: [mentorCRUD],
})
export class MentorModule {}
