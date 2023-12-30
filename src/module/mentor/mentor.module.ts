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
import { User } from '@/entity/user.entity';
import Timeslot from '@/entity/timeslot.entity';
import { ServiceService } from './service/service.service';
import { TimeslotService } from './service/timeslot.service';
import { MentorStatus } from '@/entity/mentorStatus.entity';
import { MentorStatusService } from './service/mentorStatus.service';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Service,
            Mentor,
            Location,
            User,
            Timeslot,
            MentorStatus,
        ]),
    ],
    controllers: [MentorControllerPublic],
    providers: [
        {
            provide: mentorCRUD,
            useClass: mentorCRUDService,
        },
        MentorFilterService,
        MentorSearchingService,
        ServiceService,
        TimeslotService,
        MentorStatusService,
    ],
    exports: [mentorCRUD],
})
export class MentorModule {}
