import { MentorStatus } from '@/entity/mentorStatus.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class MentorStatusService {
    @InjectRepository(MentorStatus)
    private mentorStatusRepo: Repository<MentorStatus>;

    async getMentorStatuses() {
        return await this.mentorStatusRepo.find();
    }
}
