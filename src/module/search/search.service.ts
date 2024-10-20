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
import { DateTime } from 'ics';
import * as moment from 'moment';

export class SearchService {
    constructor(
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(ServiceType)
        private readonly serviceTypeRepo: Repository<ServiceType>,
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>
    ) {}

    async search(searchPayload: SearchFilter): Promise<any[]> {
        //Helper map/dictionary to fill in service type detail based on service type id later.
        //This can be store into the memory cache as it almost never change.
        const serviceTypes = await this.serviceTypeRepo.find();
        const serviceTypesMap = new Map();
        serviceTypes.forEach(serviceType => {
            const serviceTypeView: any = {};
            serviceTypeView.id = serviceType.id;
            serviceTypeView.name = serviceType.name;
            serviceTypeView.order = serviceType.order;
            serviceTypeView.workflowConfig = serviceType.workflowConfig;
            serviceTypesMap.set(serviceType.id, serviceTypeView);
        });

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

        //Get a clean hard copy of mentorWithSlots for later use.
        const slots = JSON.parse(JSON.stringify(mentorWithSlots)) as Timeslot[];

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
                id: In(Array.from(new Set(mentorWithSlots.map(c => c.mentorId)))),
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

            // Add 2024-05-30
            // remove the services or even the mentor from the search list, even if they have timeslots for such service, but cannot make up to complete full arrays of meetings.
            // Such as the mentor only have half an hour left for resume review, or have an hour for the first meeting of resume rewrite, but no time for the second meeting.
            const possibleServicesProvided = mentorSeviceProvidedMap[mentor.id];
            const serviceProvided = [];
            possibleServicesProvided.forEach(singlePossibleServiceProvided => {
                if (
                    this.hasServiceAvailabilityWithServiceTypeId(
                        slots.filter(c => c.mentorId == mentor.id),
                        JSON.parse(
                            serviceTypesMap.get(
                                singlePossibleServiceProvided.serviceTypeId
                            ).workflowConfig
                        )
                            .filter(c => c.type == 'meeting')
                            .map(c => Math.round(c.duration / 30)),
                        singlePossibleServiceProvided.serviceTypeId
                    )
                ) {
                    serviceProvided.push(singlePossibleServiceProvided);
                }
            });
            //Exclude this mentor if there is no (enough) available timeslots for any complete service.
            if (serviceProvided.length == 0) {
                return;
            }
            //Exclude this mentor if there is no (enough) available timeslots for any complete service required in the search term.
            if (
                searchPayload.serviceTypeId &&
                !searchPayload.serviceTypeId.some(r =>
                    serviceProvided.map(c => c.serviceTypeId).includes(r)
                )
            ) {
                return;
            }
            //Only show the services that this mentor is able to provide with complete full meetings within the time range selected.
            mentorViewResult.service = serviceProvided;

            mentorsViewResultArray.push(mentorViewResult);
        });

        //Filter result based on searchText (if there is one).
        let filteredMentor = mentorsViewResultArray;
        if (searchPayload.searchText) {
            const searchTextLower = searchPayload.searchText
                .replace(/\s/g, '')
                .toLowerCase();
            filteredMentor = mentorsViewResultArray.filter(item => {
                const fullname = item.user.firstName + item.user.lastName;
                return (
                    fullname
                        ?.replace(/\s/g, '')
                        .toLowerCase()
                        .includes(searchTextLower) ||
                    item.jobTitle
                        ?.replace(/\s/g, '')
                        .toLowerCase()
                        .includes(searchTextLower) ||
                    item.location?.city
                        .replace(/\s/g, '')
                        .toLowerCase()
                        .includes(searchTextLower) ||
                    item.company
                        ?.replace(/\s/g, '')
                        .toLowerCase()
                        .includes(searchTextLower) ||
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

    //24 hours minimal interval between meetings within an order.
    /**
     * An helper function that search and find if there is at least one available set of meetings for the serviceId provided. Note that mentor infomation is indicated in serviceId argument
     * and Timeslot[] must contains servicesAccepted[].serviceId. If you have only serviceTypeId within servicesAccepted[], please use hasServiceAvailabilityWithServiceTypeId().
     * @param timeslots Timeslot[] records of the specified mentor. Each element in the array must contains Timeslot.servicesAccepted.serviceId property.
     * @param meetingsDurationInChunks The length of the array is the number of meetings of this order/service. The number as element is the duration of the meetings in minutes when multiplied by 30 (aka the length of a single timeslot).
     * If there are multiple meetings within this service, each meeting's start time must be at least 24 hours apart from each other.
     * @param serviceId The required service for the search specified by the serviceId. Note that this is unique for each mentor, which is different from serviceTypeId.
     * @returns True if there is such availability, false otherwise.
     */
    hasServiceAvailability(
        timeslots: Timeslot[],
        meetingsDurationInChunks: number[],
        serviceId: number
    ): boolean {
        let startTimes = timeslots
            .filter(
                c =>
                    c.isAvailable && c.servicesAccepted.map(d => d.id).includes(serviceId)
            )
            .map(c => new Date(c.start))
            .sort((date1, date2) => date1.valueOf() - date2.valueOf());
        let result = true;
        meetingsDurationInChunks.forEach(chunksize => {
            const meetingStartDate = this.searchForPossibleMeetingTime(
                startTimes,
                chunksize
            );
            if (meetingStartDate.getTime() == new Date(null).getTime()) {
                result = false;
                return;
            }
            //The possible starting point of the next meeting is 24 hours later.
            startTimes = startTimes
                .filter(c => c > moment(meetingStartDate).add(24, 'hours').toDate())
                .sort((date1, date2) => date1.valueOf() - date2.valueOf());
        });
        return result;
    }

    //24 hours minimal interval between meetings within an order.
    /**
     * An helper function that search and find if there is at least one available set of meetings for the serviceTypeId provided.
     * This is an overload method with hasServiceAvailability(). Please check that method for further description.
     * @param timeslots Timeslot[] records of the specified mentor. Each element in the array must contains Timeslot.servicesAccepted.serviceTypeId property.
     * @param meetingsDurationInChunks The length of the array is the number of meetings of this order/service. The number as element is the duration of the meetings in minutes when multiplied by 30 (aka the length of a single timeslot).
     * If there are multiple meetings within this service, each meeting's start time must be at least 24 hours apart from each other.
     * @param serviceTypeId The required service for the search specified by the serviceTypeId. Note that this is shared among mentors and is different from serviceId.
     * @returns True if there is such availability, false otherwise.
     */
    hasServiceAvailabilityWithServiceTypeId(
        timeslots: Timeslot[],
        meetingsDurationInChunks: number[],
        serviceTypeId: number
    ): boolean {
        let startTimes = timeslots
            .filter(
                c =>
                    c.isAvailable &&
                    c.servicesAccepted.map(d => d.serviceTypeId).includes(serviceTypeId)
            )
            .map(c => new Date(c.start))
            .sort((date1, date2) => date1.valueOf() - date2.valueOf());
        let result = true;
        meetingsDurationInChunks.forEach(chunksize => {
            const meetingStartDate = this.searchForPossibleMeetingTime(
                startTimes,
                chunksize
            );
            if (meetingStartDate.getTime() == new Date(null).getTime()) {
                result = false;
                return;
            }
            //The possible starting point of the next meeting is 24 hours later.
            //const newStartTime = moment(meetingStartDate).add(24, 'hours').toDate();
            startTimes = startTimes
                .filter(
                    c =>
                        c.valueOf() >
                        moment(meetingStartDate).add(24, 'hours').toDate().valueOf()
                )
                .sort((date1, date2) => date1.valueOf() - date2.valueOf());
        });
        return result;
    }

    /**
     * An helper function for hasServiceAvailability() and hasServiceAvailabilityWithServiceTypeId(). Judge whether there is a available time for a single meeting for the given
     * timeslots defined by times. The duration of the meeting is defined by chunksize.
     * @param times A simplified timeslot[] which contains array of starting times of 30 minutes timeslots
     * @param chunksize The duration of the meeting in minutes when multiplied by 30 (aka the length of a single timeslot).
     * @returns The earliest datetime of the meeting start time. Returns 1970 Jan 01 if there is no available time for such meeting.
     */
    private searchForPossibleMeetingTime(times: Date[], chunksize: number): Date {
        times = times.sort((date1, date2) => date1.valueOf() - date2.valueOf());
        let initTime = new Date(null);
        let timeShifter = new Date(null);
        let continuousChunk = 0;
        let result = new Date(null);

        for (let i = 0; i < times.length; i++) {
            if (
                moment(timeShifter).add(30, 'minutes').toDate().getTime() ==
                times[i].getTime()
            ) {
                continuousChunk = continuousChunk + 1;
                timeShifter = moment(timeShifter).add(30, 'minutes').toDate();
            } else {
                initTime = moment(times[i]).toDate();
                timeShifter = moment(times[i]).toDate();
                continuousChunk = 1;
            }

            if (continuousChunk == chunksize) {
                result = initTime;
                break;
            }
        }

        return result;
    }

    /**
     * Check if 'text' is a subset of any element in 'array'
     * @returns True if 'text' is a subset of at least one element in 'array' regardless of white spaces or upper/lower cases.
     */
    private isSubstringIncludedInArray(array: string[], text: string): boolean {
        const textLower = text.replace(/\s/g, '').toLowerCase();
        let result = false;
        array.forEach(element => {
            if (element.replace(/\s/g, '').toLowerCase().includes(textLower)) {
                result = true;
                return;
            }
        });
        return result;
    }
}
