import { Injectable } from '@nestjs/common';
import { IMentorCRUD } from '../mentor.interfaces';
import { In, Repository } from 'typeorm';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class mentorCRUDService implements IMentorCRUD {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    async getMentorBriefInfo(mentorIDs: number[]) {
        const relatedMentorUserInfo = await this.mentorRepo.find({
            relations: { user: true },
            where: { user: { id: In(mentorIDs) } },
        });
        return { ...relatedMentorUserInfo, ccc: 'lslaala' };
    }

    async getMentorDetailInfo(mentorID: number) {
        const relatedMentorUserInfo = await this.mentorRepo.find({
            relations: { user: true },
            where: { user: { id: mentorID } },
        });
        return { ...relatedMentorUserInfo, bbb: 'lalalal' };
    }
}
