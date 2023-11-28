import { Module } from '@nestjs/common';
import { MentorControllerPublic } from './mentor.controller';
import { mentorCRUDService } from './service/mentor-crud.service';
import { mentorCRUD } from './mentor.interfaces';
import { MentorByConditionService } from './service/mentor-conditional.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from '@/entity/service.entity';
import { ServiceType } from '@/entity/service-type.entity';
import { User } from '@/entity/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Service, ServiceType])],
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
