import { Mentor } from '@/entity/mentor.entity';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { MentorRetDTO, PaginatedFormat, SearchArgDTO } from '@/module/mentor/mentor.dto';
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
        const { searchStr, page = 1, size = 5, dateRangeFrom, dateRangeTo } = searchDto;

        let mentorEntities: Mentor[] = [];
        try {
            mentorEntities = await this.mentorRepo
                .createQueryBuilder('mentor')
                .select(['mentor.id'])
                .leftJoinAndSelect('mentor.user', 'user')
                .leftJoinAndSelect('mentor.location', 'location')
                .leftJoinAndSelect('mentor.company', 'company')
                .leftJoinAndSelect('mentor.field', 'field')
                .leftJoinAndSelect('mentor.timeslot', 'timeslot')

                // .andWhere('timeslot.end < :rangeEnd', { rangeEnd: `${dateRangeTo}` })
                // .where('user.firstName like :likeStr', {
                //     likeStr: `%${searchStr}%`,
                // })
                .where(
                    new Brackets(qb => {
                        qb.where('user.firstName like :likeStr', {
                            likeStr: `%${searchStr}%`,
                        })
                            .orWhere('user.lastName like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            })
                            .orWhere('location.name like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            })
                            .orWhere('company.name like :likeStr', {
                                likeStr: `%${searchStr}%`,
                            });
                    })
                )
                // .andWhere(
                //     new Brackets(qb => {
                //         qb.where(
                //             'timeslot.start between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                //             {
                //                 rangeFrom: `${Math.floor(dateRangeFrom / 1000)}`,
                //                 rangeEnd: `${Math.floor(dateRangeTo / 1000)}`,
                //             }
                //         ).orWhere(
                //             'timeslot.end between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                //             {
                //                 rangeFrom: `${Math.floor(dateRangeFrom / 1000)}`,
                //                 rangeEnd: `${Math.floor(dateRangeTo / 1000)}`,
                //             }
                //         );
                //     })
                // )
                .andWhere(
                    'timeslot.start between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                    {
                        rangeFrom: `${Math.floor(dateRangeFrom / 1000)}`,
                        rangeEnd: `${Math.floor(dateRangeTo / 1000)}`,
                    }
                )
                .andWhere(
                    'timeslot.end between from_unixtime(:rangeFrom) and from_unixtime(:rangeEnd)',
                    {
                        rangeFrom: `${Math.floor(dateRangeFrom / 1000)}`,
                        rangeEnd: `${Math.floor(dateRangeTo / 1000)}`,
                    }
                )
                .distinct()
                .orderBy('mentor.id')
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

        return retPaginatedMentors;
    }
}
