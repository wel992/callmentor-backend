import Timeslot from '@/entity/timeslot.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TimeslotService {
    @InjectRepository(Timeslot)
    private timeslotRepo: Repository<Timeslot>;

    async getTimeslotsByMentorId(id: number) {
        return await this.timeslotRepo.find({
            relations: { servicesAccepted: true },
            where: {
                mentorId: id,
                isAvailable: true,
            },
        });
    }

    async saveTimeslot(timeslot: Timeslot) {
        return await this.timeslotRepo.save(timeslot);
    }
}
