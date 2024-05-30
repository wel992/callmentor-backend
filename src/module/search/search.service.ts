import { CurrentUserType } from '@/decorators/currentUserType';
import {
    BadRequestException,
    ForbiddenException,
    InternalServerErrorException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { PaginateQuery, paginate } from 'nestjs-paginate';
import { SearchFilter } from './dto/searchBody.dto';
import { Mentor } from '@/entity/mentor.entity';
import Timeslot from '@/entity/timeslot.entity';
import { Between, ILike, In, Repository } from 'typeorm';
import { Service } from '@/entity/service.entity';
import { ServiceType } from '@/entity/service-type.entity';

export class SearchService {
    constructor(
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(ServiceType)
        private readonly serviceTypeRepo: Repository<ServiceType>
    ) {}

    async search(searchPayload: SearchFilter): Promise<any[]> {
        //Get all mentor ids that are available to provide services wanted within price range and time range.
        let mentorWithSlots = await this.timeslotRepo.find({
            where: {
                start: Between(
                    searchPayload.startTimeRange[0],
                    searchPayload.startTimeRange[1]
                ),
                isAvailable: true,
                deletedAt: null,
                servicesAccepted: {
                    // serviceTypeId:
                    //     searchPayload.serviceTypeId?.length > 0
                    //         ? In(searchPayload.serviceTypeId)
                    //         : undefined,
                    price:
                        searchPayload.priceRange?.length == 2
                            ? Between(
                                  searchPayload.priceRange[0],
                                  searchPayload.priceRange[1]
                              )
                            : undefined,
                    isAvailable: true,
                },
            },
            relations: {
                servicesAccepted: true,
            },
        });

        //Helper map/dictionary to fill in service type detail based on service type id later.
        const serviceTypes = await this.serviceTypeRepo.find();
        const serviceTypesMap = new Map();
        serviceTypes.forEach(serviceType => {
            const serviceTypeView: any = {};
            serviceTypeView.id = serviceType.id;
            serviceTypeView.name = serviceType.name;
            serviceTypeView.order = serviceType.order;
            serviceTypesMap.set(serviceType.id, serviceTypeView);
        });

        //Create a dictionary with key:mentorid and value:serviceTypeId[].  serviceTypeId[] may contain duplicates that will be removed later.
        const mentorSeviceProvidedMap = {};
        mentorWithSlots.forEach(singleMentorWithSlot => {
            if (!mentorSeviceProvidedMap[singleMentorWithSlot.mentorId]) {
                mentorSeviceProvidedMap[singleMentorWithSlot.mentorId] = [];
            }
            const serviceTypesIds = singleMentorWithSlot.servicesAccepted.map(
                c => c.serviceTypeId
            );
            serviceTypesIds.forEach(serviceTypeId => {
                mentorSeviceProvidedMap[singleMentorWithSlot.mentorId].push(
                    serviceTypeId
                );
            });
        });

        //Remove duplicates from key:mentorid and value:serviceTypeId[] dictionary generated above, then pick only useful infomation to fill the service entity.
        //After this operation mentorSeviceProvidedMap will be key:mentorid and value:service[] (with only userful info)
        Object.keys(mentorSeviceProvidedMap).forEach(function (key) {
            //Remove duplicates.
            const servicesAcceptedTypeIdSet: Set<number> = new Set(
                mentorSeviceProvidedMap[key]
            );

            const servicesAcceptedResult = [];
            servicesAcceptedTypeIdSet.forEach(serviceAcceptedTypeId => {
                const singleServiceView: any = {};
                singleServiceView.serviceTypeId = serviceAcceptedTypeId;
                singleServiceView.serviceType = {};
                singleServiceView.serviceType =
                    serviceTypesMap.get(serviceAcceptedTypeId);
                servicesAcceptedResult.push(singleServiceView);
            });
            mentorSeviceProvidedMap[key] = servicesAcceptedResult;
        });

        // filter mentors with searchPayload.serviceTypeId
        if (searchPayload.serviceTypeId) {
            mentorWithSlots = mentorWithSlots.filter(
                timeslot =>
                    timeslot.servicesAccepted.filter(service =>
                        searchPayload.serviceTypeId.includes(service.serviceTypeId)
                    ).length > 0
            );
        }

        //Get all mentor ids with conditions above, as well as satisfying location and expertise constraint.
        const mentorsId = await this.mentorRepo.find({
            where: {
                id: In(Array.from(mentorWithSlots.map(c => c.mentorId))),
                locationId:
                    searchPayload.locationId?.length > 0
                        ? In(searchPayload.locationId)
                        : undefined,
                expertise: {
                    id:
                        searchPayload.expertiseId?.length > 0
                            ? In(searchPayload.expertiseId)
                            : undefined,
                },
            },
            select: {
                id: true,
            },
        });

        //Query all mentors detail based on the mentor ids we get.
        const mentors = await this.mentorRepo.find({
            where: {
                id: In(mentorsId.map(c => c.id)),
            },
            relations: {
                user: true,
                location: true,
                expertise: true,
                field: true,
            },
        });

        //Prepare final result, removing unnecessary entries
        const mentorsViewResultArray = [];
        mentors.forEach(mentor => {
            const mentorViewResult: any = {};
            mentorViewResult.id = mentor.id;
            mentorViewResult.user = {};
            mentorViewResult.user.id = mentor.user.id;
            mentorViewResult.user.firstName = mentor.user.firstName;
            mentorViewResult.user.lastName = mentor.user.lastName;
            mentorViewResult.user.avatarId = mentor.user.avatarId;
            mentorViewResult.jobTitle = mentor.jobTitle;
            mentorViewResult.company = mentor.company;
            mentorViewResult.location = mentor.location;
            mentorViewResult.expertise = mentor.expertise;
            mentorViewResult.ifProvideReferral = mentor.ifProvideReferral;
            mentorViewResult.field = mentor.field;
            mentorViewResult.service = mentorSeviceProvidedMap[mentor.id];

            mentorsViewResultArray.push(mentorViewResult);
        });

        //Filter result based on searchText (if there is one).
        let filteredMentor = mentorsViewResultArray;
        if (searchPayload.searchText) {
            const searchTextLower = searchPayload.searchText.replace(/\s/g,'').toLowerCase();
            filteredMentor = mentorsViewResultArray.filter(item => {
                const fullname = item.user.firstName + item.user.lastName;
                return ( 
                    fullname?.replace(/\s/g,'').toLowerCase().includes(searchTextLower) ||
                    item.user.jobTitle?.replace(/\s/g,'').toLowerCase().includes(searchTextLower) ||
                    item.location?.city.replace(/\s/g,'').toLowerCase().includes(searchTextLower) ||
                    item.company?.replace(/\s/g,'').toLowerCase().includes(searchTextLower) ||
                    this.isSubstringIncludedInArray(
                        item.field.map(c => c.name),
                        searchTextLower
                    ) ||
                    this.isSubstringIncludedInArray(
                        item.expertise.map(c => c.name),
                        searchTextLower
                    ) ||
                    this.isSubstringIncludedInArray(
                        item.service.map(c => c.serviceType.name),
                        searchTextLower
                    )
                );
            });
        }
        return filteredMentor;
    }

    private isSubstringIncludedInArray(array: string[], text: string): boolean {
        const textLower = text.replace(/\s/g,'').toLowerCase();
        let result = false;
        array.forEach(element => {
            if (element.replace(/\s/g,'').toLowerCase().includes(textLower)) {
                result = true;
                return;
            }
        });
        return result;
    }
}
