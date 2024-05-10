import { Module } from '@nestjs/common';
import { ServiceService } from './service.service';
import { ServiceController } from './service.controller';
import { Service } from '@/entity/service.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceType } from '@/entity/service-type.entity';
import Timeslot from '@/entity/timeslot.entity';
import { Mentor } from '@/entity/mentor.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Service, ServiceType, Timeslot, Mentor])],
    controllers: [ServiceController],
    providers: [ServiceService],
    exports: [ServiceService]
})
export class ServiceModule {}
