import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { IMentorCRUD } from '../mentor.interfaces';
import { In, Repository } from 'typeorm';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CURDArgDTO, MentorRetDTO } from '../mentor.dto';

@Injectable()
export class mentorCRUDService implements IMentorCRUD {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    async getMentorBriefInfo(curdArg: CURDArgDTO) {
        const { ids: mentorIDs, page, size } = curdArg;

        let relatedMentorUserInfo = [] as Mentor[];
        try {
            relatedMentorUserInfo = await this.mentorRepo.find({
                relations: {
                    user: true,
                    jobTitle: true,
                    field: true,
                    company: true,
                    location: true,
                    service: true,
                },
                where: { id: mentorIDs.length !== 0 ? In(mentorIDs) : undefined },
                skip: (page - 1) * size,
                take: size,
            });
        } catch (error) {
            Logger.error('\n' + error, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        return {
            data: relatedMentorUserInfo.map<MentorRetDTO>(mentor =>
                MentorRetDTO.convertMentorEntityToReturnDTO(mentor)
            ),
            meta: {
                page,
                size,
            },
        };
    }

    async getMentorDetailInfo(mentorID: number) {
        const relatedMentorUserInfo = await this.mentorRepo.find({
            relations: { user: true },
            where: { user: { id: mentorID } },
        });
        return { ...relatedMentorUserInfo, bbb: 'lalalal' };
    }

    async getMentor(id: number) {
        return await this.mentorRepo.findOne({
            relations: {
                user: true,
                jobTitle: true,
                field: true,
                company: true,
                location: true,
            },
            where: { id },
        });
    }

    async saveMentor(mentor: Mentor) {
        return await this.mentorRepo.save(mentor);
    }
}
