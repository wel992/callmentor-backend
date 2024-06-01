import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';
import { Mentor } from '@/entity/mentor.entity';
import Timeslot from '@/entity/timeslot.entity';
import { ServiceType } from '@/entity/service-type.entity';
import { Service } from '@/entity/service.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Mentor, Timeslot, ServiceType, Service]), AuthModule],
    providers: [SearchService],
    controllers: [SearchController],
    exports: [SearchService],
})
export class SearchModule {}
