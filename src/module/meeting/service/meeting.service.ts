import { Meeting } from '@/entity/meeting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FilterOperator, PaginateQuery, Paginated, paginate } from 'nestjs-paginate';
import { ObjectLiteral, Repository } from 'typeorm';

export class MeetingService {
    constructor(
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>
    ) {}

    public async getAll(query: PaginateQuery): Promise<Paginated<Meeting>> {
        const config = {
            relations: [
                'meetingStatus',
                'mentor',
                'mentee',
                'service',
                'service.serviceType',
                'timeslot',
                'mentor.user',
                'mentor.user.avatar',
                'mentor.jobTitle',
                'mentor.location',
                'mentor.company',
                'mentee.user',
                'mentee.user.avatar',
                'mentee.school',
                'mentee.degree',
            ],
            sortableColumns: ['timeslot.start'],
            defaultSortBy: [['timeslot.start', 'DESC']],
            searchableColumns: [],
            filterableColumns: {
                mentorId: [FilterOperator.EQ],
                menteeId: [FilterOperator.EQ],
                'meetingStatus.name': [FilterOperator.EQ, FilterOperator.IN],
            },
        };
        return paginate<any>(query, this.meetingRepo, config as any);
    }

    public async getMeeting(id) {
        return await this.meetingRepo.findOne({
            relations: {
                meetingStatus: true,
                mentor: {
                    user: true,
                    jobTitle: true,
                    location: true,
                    company: true,
                },
                mentee: {
                    user: true,
                    school: true,
                    degree: true,
                },
                service: {
                    serviceType: true,
                },
                timeslot: true,
            },
            where: {
                id,
            },
        });
    }
}
