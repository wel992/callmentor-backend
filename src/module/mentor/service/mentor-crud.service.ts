import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { MentorSaveDTO } from '../dto/mentor-crud.dto';

@Injectable()
export class mentorCRUDService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>
    ) {}

    async getMentor(id: number, self: boolean = false) {
        return await this.getMentorInternal(id, self);
    }

    async saveMentor(currentUser: User, mentorSaveDTO: MentorSaveDTO) {
        currentUser.firstName = mentorSaveDTO.firstName;
        currentUser.lastName = mentorSaveDTO.lastName;
        currentUser.avatarId = mentorSaveDTO.avatarId;
        await this.userRepo.save(currentUser);
        const mentor = await this.mentorRepo.save(mentorSaveDTO);
        return await this.getMentorInternal(mentor.id, true);
    }

    private async getMentorInternal(id: number, self: boolean = false) {
        return await this.mentorRepo.findOne({
            relations: {
                user: true,
                jobTitle: true,
                field: true,
                company: true,
                location: true,
                jobOffer: self,
                workPermit: self,
            },
            where: { id },
        });
    }
}
