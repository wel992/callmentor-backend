import { CurrentUserType } from '@/decorators/currentUserType';
import {
    BadRequestException,
    ForbiddenException,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { PaginateQuery, paginate } from 'nestjs-paginate';
import { SearchBody } from './dto/searchBody.dto';
import { Mentor } from '@/entity/mentor.entity';
import Timeslot from '@/entity/timeslot.entity';
import { Between, In, Repository } from 'typeorm';
import { Service } from '@/entity/service.entity';

export class SearchService {
    constructor(
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
    ) {}

    async search(searchPayload: SearchBody):Promise<Mentor[]>{
        var mentorWithSlots = await this.timeslotRepo.find({
            where:{
                start: Between(searchPayload.startTimeRange[0], searchPayload.startTimeRange[1]),
                isAvailable: true,
                deletedAt: null,
                servicesAccepted:{
                    serviceTypeId: searchPayload.serviceTypeId?.length > 0 ? In(searchPayload.serviceTypeId) : undefined,
                    price: Between(searchPayload.priceRange[0], searchPayload.priceRange[1]),
                    isAvailable: true
                }
            },
            select:{
                mentorId: true
            }
        });
        var mentorWithSlotsSet = new Set(mentorWithSlots.map((c) => c.mentorId));

        const mentorsId = await this.mentorRepo.find({
            where:{
                id: In(Array.from(mentorWithSlotsSet)),
                locationId: searchPayload.locationId?.length > 0 ? In(searchPayload.locationId) : undefined,
                expertise:{
                    id: searchPayload.expertiseId?.length > 0 ? In(searchPayload.expertiseId) : undefined
                }
            },
            select:{
                id: true
            }
        });

        const mentors = await this.mentorRepo.find({
            where:{
                id: In(mentorsId.map((c) => c.id))
            },
            relations:{
                user: true,
                location: true,
                service: {
                    serviceType: true,
                },
                expertise: true,
            },
            select:{
                id: true,
                user:{
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatarId: true,
                },
                jobTitle: true,
                company: true,
                location:{
                    id: true,
                    city: true,
                },
                service:{
                    id: true,
                    serviceType:{
                        id: true,
                        name: true,
                        order: true,
                    },
                    isAvailable: true,
                },
                expertise:{
                    id: true,
                    name: true,
                },
                ifProvideReferral:true

            }
        });

        return mentors;
    }
}