import { Mentor } from '@/entity/mentor.entity';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MentorRetDTO, SearchArgDTO } from '../mentor.dto';
@Injectable()
export class MentorSearchingService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    /**
     * TODO: Search By DateRange
     */
    async getMentorsBySearchStringAndDateRange(
        searchDto: SearchArgDTO
    ): Promise<MentorRetDTO[]> {
        let mentorEntities: Mentor[] = [];
        try {
            mentorEntities = await this.mentorRepo
                .createQueryBuilder('mentor')
                .leftJoinAndSelect('mentor.user', 'user')
                .leftJoinAndSelect('mentor.location', 'location')
                .leftJoinAndSelect('mentor.company', 'company')
                .leftJoinAndSelect('mentor.field', 'field')
                .where('user.firstName like :likeStr', {
                    likeStr: `%${searchDto.searchStr}%`,
                })
                .orWhere('user.lastName like :likeStr', {
                    likeStr: `%${searchDto.searchStr}%`,
                })
                .orWhere('location.name like :likeStr', {
                    likeStr: `%${searchDto.searchStr}%`,
                })
                .orWhere('company.name like :likeStr', {
                    likeStr: `%${searchDto.searchStr}%`,
                })
                // .andWhere()
                .getMany();
        } catch (error) {
            Logger.error('\n' + error.message, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        const retMentors = mentorEntities.map(mentor =>
            MentorRetDTO.convertMentorEntityToReturnDTO(mentor)
        );

        return retMentors;
    }
}
