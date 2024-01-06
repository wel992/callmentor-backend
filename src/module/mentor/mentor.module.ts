import { Module } from '@nestjs/common';
import { MentorControllerPublic } from './mentor.controller';
import { mentorCRUDService } from './service/mentor-crud.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '@/entity/service.entity';
import { Mentor } from '@/entity/mentor.entity';
import { Location } from '@/entity/location.entity';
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
    providers: [mentorCRUDService, ServiceService, TimeslotService, MentorStatusService],
    exports: [],
})
export class MentorModule {}
