import { Mentor } from '@/entity/mentor.entity';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { MentorRetDTO, PaginatedFormat, SearchArgDTO } from '@/module/mentor/mentor.dto';
import dayjs from '@/util/dayjs';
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
    ): Promise<PaginatedFormat<MentorRetDTO[]>> {
        const { searchStr, page = 1, size, dateRangeFrom, dateRangeTo } = searchDto;

        let mentorEntities: Mentor[] = [];
        try {
            mentorEntities = await this.mentorRepo
                .createQueryBuilder('mentor')
                .leftJoinAndSelect('mentor.user', 'user')
                .leftJoinAndSelect('user.avatar', 'file')
                .leftJoinAndSelect('mentor.location', 'location')
                .leftJoinAndSelect('mentor.company', 'company')
                .leftJoinAndSelect('mentor.field', 'field')
                .leftJoinAndSelect('mentor.jobTitle', 'jobTitle')
                .leftJoinAndSelect('mentor.timeslot', 'timeslot')
                .leftJoinAndSelect('mentor.service', 'service')
                .leftJoinAndSelect('service.serviceType', 'serviceType')
                .where(
                    new Brackets(qb => {
                        qb.orWhere('user.firstName like :likeStr', {
                            likeStr: `%${searchStr}%`,
                        })
                            .orWhere('user.lastName like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            })
                            .orWhere('location.city like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            })
                            .orWhere('company.name like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            });
                    })
                )
                .andWhere(
                    'timeslot.start between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                    {
                        rangeFrom: `${dayjs(dateRangeFrom).unix()}`,
                        rangeEnd: `${dayjs(dateRangeTo).unix()}`,
                    }
                )
                .andWhere(
                    'timeslot.end between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                    {
                        rangeFrom: `${dayjs(dateRangeFrom).unix()}`,
                        rangeEnd: `${dayjs(dateRangeTo).unix()}`,
                    }
                )
                .distinct()
                .orderBy('mentor.id', 'ASC')
                .skip((page - 1) * size)
                .take(size)
                .getMany();
        } catch (error) {
            Logger.error('\n' + error, 'MentorFilterService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        const retPaginatedMentors = {
            data: mentorEntities.map(mentor =>
                MentorRetDTO.convertMentorEntityToReturnDTO(mentor)
            ),
            meta: {
                page,
                size,
            },
        };

        // console.log('retMentors.length', mentorEntities.length);

        return retPaginatedMentors;
    }
}
