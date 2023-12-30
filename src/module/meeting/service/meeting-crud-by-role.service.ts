import { Meeting } from '@/entity/meeting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
    MeetingCURDByRoleArgDTO,
    MeetingWithMenteeInfoRetDTO,
    MeetingWithMentorInfoRetDTO,
} from '../dto/meeting.dto';
import { InternalServerErrorException, Logger } from '@nestjs/common';
import { PaginatedFormat } from '@/base/dto/pagination.dto';
import { removeObjectArrDuplicates } from '@/util';

export class MeetingCRUDByRoleService {
    constructor(
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>
    ) {}

    async getMeetingsByMentorIds(
        meetingCURDByRoleArgs: MeetingCURDByRoleArgDTO
    ): Promise<PaginatedFormat<MeetingWithMentorInfoRetDTO[]>> {
        const { id: ids, page, size } = meetingCURDByRoleArgs;

        let meetingEntities: Meeting[] = [];
        try {
            meetingEntities = await this.meetingRepo.find({
                relations: {
                    mentor: { company: true, user: { avatar: true }, location: true },
                    timeslot: true,
                    service: { serviceType: true },
                    meetingStatus: true,
                },
                where: {
                    mentor: { id: In(ids) },
                },
                order: { mentor: { id: 'ASC' } },
                skip: (page - 1) * size,
                take: size,
            });
            // .select(['mentor.id'])
            // = await this.meetingRepo
            //     .createQueryBuilder('meeting')
            //     .leftJoinAndSelect('meeting.mentor', 'mentor')
            //     .leftJoinAndSelect('meeting.timeslot', 'timeslot')
            //     .leftJoinAndSelect('meeting.service', 'service')
            //     .leftJoinAndSelect('meeting.meetingStatus', 'meetingStatus')
            //     .where('mentor.id IN (:...mentorIDs)', { mentorIDs: ids })
            //     .distinct()
            //     .orderBy('mentor.id', 'ASC')
            //     .skip((page - 1) * size)
            //     .take(size)
            //     .getMany();
        } catch (error) {
            Logger.error('\n' + error, 'MeetingCRUDByRoleService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        meetingEntities = removeObjectArrDuplicates<Meeting>(meetingEntities, 'id');

        const retPaginatedMeetings = {
            data: meetingEntities.map(meeting =>
                MeetingWithMentorInfoRetDTO.convertMeetingEntityToReturnDTO(meeting)
            ),
            meta: {
                page,
                size,
            },
        };

        return retPaginatedMeetings;
    }

    async getMeetingsByMenteeIds(meetingCURDByRoleArgs: MeetingCURDByRoleArgDTO) {
        const { id: ids, page, size } = meetingCURDByRoleArgs;

        let meetingEntities: Meeting[] = [];
        try {
            meetingEntities = await this.meetingRepo.find({
                relations: {
                    mentee: {
                        school: true,
                        degree: true,
                        field: true,
                        user: { avatar: true },
                    },
                    timeslot: true,
                    service: { serviceType: true },
                    meetingStatus: true,
                },
                where: {
                    mentee: { id: In(ids) },
                },
                order: { mentee: { id: 'ASC' } },
                skip: (page - 1) * size,
                take: size,
            });
            // this.meetingRepo
            //     .createQueryBuilder('meeting')
            //     .leftJoinAndSelect('meeting.mentee', 'mentee')
            //     .leftJoinAndSelect('meeting.timeslot', 'timeslot')
            //     .leftJoinAndSelect('meeting.service', 'service')
            //     .leftJoinAndSelect('meeting.meetingStatus', 'meetingStatus')
            //     .where('mentee.id IN (:...menteeIDs)', { menteeIDs: ids })
            //     .distinct()
            //     .orderBy('mentee.id', 'ASC')
            //     .skip((page - 1) * size)
            //     .take(size)
            //     .getMany();
        } catch (error) {
            Logger.error('\n' + error, 'MeetingCRUDByRoleService');
            throw new InternalServerErrorException('Database Queries Threw An Error!!');
        }

        meetingEntities = removeObjectArrDuplicates<Meeting>(meetingEntities, 'id');

        const retPaginatedMeetings = {
            data: meetingEntities.map(meeting =>
                MeetingWithMenteeInfoRetDTO.convertMeetingEntityToReturnDTO(meeting)
            ),
            meta: {
                page,
                size,
            },
        };

        return retPaginatedMeetings;
    }
}
