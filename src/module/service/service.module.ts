import { Module } from '@nestjs/common';
import { ServiceService } from './service.service';
import { ServiceController } from './service.controller';
import { Service } from '@/entity/service.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceType } from '@/entity/service-type.entity';
import Timeslot from '@/entity/timeslot.entity';
import { Mentor } from '@/entity/mentor.entity';
import { SearchModule } from '../search/search.module';
import { Availability } from '@/entity/availability.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([Service, ServiceType, Timeslot, Mentor, Availability]),
        SearchModule,
    ],
    controllers: [ServiceController],
    providers: [ServiceService],
    exports: [ServiceService],
})
export class ServiceModule {}
