import { CurrentUserType } from '@/decorators/currentUserType';
import { ServiceType } from '@/entity/service-type.entity';
import { Service } from '@/entity/service.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ServiceService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
        @InjectRepository(ServiceType)
        private readonly serviceTypeRepo: Repository<ServiceType>
    ) {}

    async getServices(currentUser: CurrentUserType): Promise<Service[]> {
        const serviceTypes = await this.serviceTypeRepo.find();
        const services = await this.serviceRepo.find({
            relations: {
                serviceType: true,
                files: true,
            },
            where: {
                mentorId: currentUser.mentorId,
            },
        });
        for (const serviceType of serviceTypes) {
            let service = services.find(s => s.serviceType.id === serviceType.id);
            if (!service) {
                service = await this.serviceRepo.save({
                    serviceType,
                    mentorId: currentUser.mentorId,
                });
                services.push(service);
            }
        }
        return services;
    }
}
