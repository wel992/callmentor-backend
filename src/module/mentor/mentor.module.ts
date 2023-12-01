import { Module } from '@nestjs/common';
import { MentorControllerPublic } from './mentor.controller';
import { mentorCRUDService } from './service/mentor-crud.service';
import { mentorCRUD } from './mentor.interfaces';
import { MentorFilterService } from './service/mentor-conditional.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '@/entity/service.entity';
import { ServiceType } from '@/entity/service-type.entity';
import { User } from '@/entity/user.entity';
import { Field } from '@/entity/field.entity';
import { Company } from '@/entity/company.entity';
import { Mentor } from '@/entity/mentor.entity';
import { Location } from '@/entity/location.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Service, Mentor, Location])],
    controllers: [MentorControllerPublic],
    providers: [
        {
            provide: mentorCRUD,
            useClass: mentorCRUDService,
        },
        MentorFilterService,
    ],
    exports: [mentorCRUD],
})
export class MentorModule {}
