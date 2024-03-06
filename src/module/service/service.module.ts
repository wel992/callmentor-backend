import { Module } from '@nestjs/common';
import { ServiceService } from './service.service';
import { ServiceController } from './service.controller';
import { Service } from '@/entity/service.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServiceType } from '@/entity/service-type.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Service, ServiceType])],
    controllers: [ServiceController],
    providers: [ServiceService],
})
export class ServiceModule {}
