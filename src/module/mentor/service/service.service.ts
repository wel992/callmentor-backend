import { Service } from '@/entity/service.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ServiceService {
    @InjectRepository(Service)
    private serviceRepo: Repository<Service>;

    async getServicesByMentorId(id: number) {
        return await this.serviceRepo.find({
            relations: { serviceType: true },
            where: { mentorId: id },
        });
    }

    async saveService(service: Service) {
        return await this.serviceRepo.save(service);
    }
}
