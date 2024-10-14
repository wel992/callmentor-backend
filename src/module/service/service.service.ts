import dataSource from '@/dataSource';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Mentor } from '@/entity/mentor.entity';
import { ServiceType } from '@/entity/service-type.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, MoreThan, MoreThanOrEqual, Repository } from 'typeorm';
import * as moment from 'moment';
import 'moment-timezone';
import { warn } from 'console';
import { SearchService } from '../search/search.service';
import { Availability } from '@/entity/availability.entity';

@Injectable()
export class ServiceService {
    constructor(
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
        @InjectRepository(ServiceType)
        private readonly serviceTypeRepo: Repository<ServiceType>,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Availability)
        private readonly availabilityRepo: Repository<Availability>,
        private readonly searchService: SearchService
    ) {}

    async getServices(currentUser: CurrentUserType): Promise<Service[]> {
        const serviceTypes = await this.serviceTypeRepo.find({
            order: {
                order: 'ASC',
            },
        });
        let services = await this.serviceRepo.find({
            relations: {
                serviceType: true,
                files: true,
            },
            where: {
                mentorId: currentUser.mentorId,
            },
            order: {
                serviceType: {
                    order: 'ASC',
                },
            },
        });
        services = services.filter(service => service.serviceType);
        for (const serviceType of serviceTypes) {
            let service = services.find(s => s.serviceType.id === serviceType.id);
            if (!service) {
                service = await this.serviceRepo.save({
                    serviceType,
                    mentorId: currentUser.mentorId,
                    isAvailable: serviceType.name === 'Coffee Chat',
                    description:
                        serviceType.name === 'Coffee Chat'
                            ? 'Come and book a Coffee Chat with me for career and networking!'
                            : null,
                });
                services.push(service);
            }
        }
        return services;
    }

    async checkIfHasResumeRewrite(serviceIds: number[]) {
        const services = await this.serviceRepo.find({
            relations: ['serviceType'],
            where: {
                id: In(serviceIds),
            },
        });
        let hasResumeRewrite = false;
        services.forEach(service => {
            if (service.serviceType?.name === 'Resume Writing') {
                hasResumeRewrite = true;
            }
        });
        return hasResumeRewrite;
    }

    isValidTimeForTimeSlot(time: string) {
        const timeDate = new Date(time);
        if (timeDate.getMinutes() != 0 && timeDate.getMinutes() != 30) {
            return false;
        }
        if (timeDate.getSeconds() != 0) {
            return false;
        }
        return true;
    }

    // /**
    //  * Check if the mentor and the user are the same person.
    //  * @param userid
    //  * @param mentorId
    //  * @returns
    //  */
    // async isMentorMatch(userid: number, mentorId: number): Promise<boolean> {
    //     const mentorRecord = await this.mentorRepo.findOne({
    //         where: {
    //             id: mentorId,
    //         },
    //     });
    //     if (mentorRecord && mentorRecord.userId == userid) {
    //         return true;
    //     } else {
    //         return false;
    //     }
    // }

    /**
     * Check if series to service ids indeed belong to the specified mentor
     * @param mentorId
     * @param serviceAccepted
     * @returns
     */
    async isServicesMatch(mentorId: number, serviceAccepted: any[]): Promise<boolean> {
        let isServicesMatch = true;
        const serviceIds = serviceAccepted.map(obj => obj.id);
        const services = await this.serviceRepo.find({
            where: {
                id: In(serviceIds),
            },
        });
        services.forEach(service => {
            if (service.mentorId != mentorId) {
                isServicesMatch = false;
            }
        });
        return isServicesMatch;
    }

    async addTimeSlot(mentorId: number, startTimes: Date[], services: Service[]) {
        //Get repeated slots
        const repeatedSlots = await this.timeslotRepo.find({
            where: {
                start: In(startTimes),
                mentorId: mentorId,
            },
            relations: {
                servicesAccepted: true,
            },
        });
        const newTimeSlots = [];
        const nonRepeatedTimeSlot = startTimes.filter(
            c => !repeatedSlots.map(a => a.start.getTime()).includes(c.getTime())
        );
        //Insert new timeslots if there are no repeated
        nonRepeatedTimeSlot.forEach(async startTime => {
            if (!repeatedSlots.map(c => c.start).includes(startTime)) {
                const newTimeSlot = new Timeslot();
                newTimeSlot.mentorId = mentorId;
                newTimeSlot.start = startTime;
                newTimeSlot.servicesAccepted = services;
                newTimeSlots.push(newTimeSlot);
            }
        });
        await this.timeslotRepo.save(newTimeSlots);
        //Update existing timeslot with unioned services.
        repeatedSlots.forEach(slot => {
            slot.servicesAccepted = [...new Set([...slot.servicesAccepted, ...services])];
        });
        await this.timeslotRepo.save(repeatedSlots);
        return { isSuccess: true };
    }

    async deleteTimeSlot(mentorId: number, startTimes: Date[]) {
        const slots = await this.timeslotRepo.find({
            where: {
                start: In(startTimes),
                mentorId: mentorId,
                isAvailable: true,
            },
        });
        await this.timeslotRepo.remove(slots);
        return { isSuccess: true };
    }

    async batchDeleteTimeSlot(mentorId: number, start: Date, end?: Date) {
        let condition = MoreThanOrEqual(start);
        if (end) {
            const realEnd = moment(end).subtract(1, 'seconds').toDate();
            condition = Between(start, realEnd);
        }
        const slots = await this.timeslotRepo.find({
            where: {
                start: condition,
                mentorId: mentorId,
                isAvailable: true,
            },
        });
        await this.timeslotRepo.remove(slots);
        return { isSuccess: true };
    }

    async updateTimeSlot(mentorId: number, startTimes: Date[], services: Service[]) {
        // const services = await this.serviceRepo.find({
        //     where :{
        //         mentorId: mentorId,
        //         serviceTypeId: In(serviceTypeIds)
        //     }
        // });
        const slots = await this.timeslotRepo.find({
            where: {
                start: In(startTimes),
                mentorId: mentorId,
            },
        });
        slots.forEach(async slot => {
            slot.servicesAccepted = services;
        });
        await this.timeslotRepo.save(slots);
        return { isSuccess: true };
    }

    //Release time slot and make them available again, if an order is cancelled.
    async releaseTimeSlot(start: Date, end: Date, mentorId: number) {
        if (start.getMinutes() != 0 && start.getMinutes() != 30) {
            throw new BadRequestException(
                'The start time must be on the hour or half past.'
            );
        }
        if (start.getSeconds() != 0) {
            throw new BadRequestException(
                'The start time must be on the hour or half past.'
            );
        }

        const startDateSet = this.getStartDateSet(start, end);

        const slots = await this.timeslotRepo.find({
            where: {
                start: In(startDateSet),
                mentorId: mentorId,
            },
        });
        slots.forEach(async slot => {
            slot.isAvailable = true; //Make the slots available.
        });
        await this.timeslotRepo.save(slots);
    }

    async bookTimeSlots(start: Date, end: Date, mentorId: number) {
        if (start.getMinutes() != 0 && start.getMinutes() != 30) {
            throw new BadRequestException(
                'The start time must be on the hour or half past.'
            );
        }
        if (start.getSeconds() != 0) {
            throw new BadRequestException(
                'The start time must be on the hour or half past.'
            );
        }

        const startDateSet = this.getStartDateSet(start, end);

        const slots = await this.timeslotRepo.find({
            where: {
                start: In(startDateSet),
                mentorId: mentorId,
            },
        });
        if (slots.filter(element => !element.isAvailable).length > 0) {
            throw new BadRequestException(
                'Operation failed. At least one of the timeslot is not available.'
            );
        }
        slots.forEach(slot => {
            slot.isAvailable = false; //Make the slots unavailable.
        });
        await this.timeslotRepo.save(slots);
    }

    /**
     * Get all available services of a given mentor, if the service is both turned on by the mentor, and has at least one set of timeslots for all meetings from two days later to future.
     * @param mentorId
     * @param filesIncluded whether to join and include files entity to the service entity.
     * @returns
     */
    async getAvailableServices(
        mentorId: number,
        filesIncluded: boolean = false
    ): Promise<Service[]> {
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

        const allTimeSlots = await this.timeslotRepo.find({
            where: {
                mentorId: mentorId,
                isAvailable: true,
                deletedAt: null,
                start: MoreThan(moment().add(36, 'hours').startOf('day').toDate()), //Can only order service at least 36 hours later.
            },
            relations: {
                servicesAccepted: true,
            },
        });

        const possibleServicesProvided = await this.serviceRepo.find({
            where: {
                isAvailable: true,
                mentorId: mentorId,
            },
            relations: {
                files: filesIncluded,
            },
        });

        const availableServices = [];

        possibleServicesProvided.forEach(singlePossibleServiceProvided => {
            if (
                this.searchService.hasServiceAvailability(
                    allTimeSlots,
                    JSON.parse(
                        serviceTypesMap.get(singlePossibleServiceProvided.serviceTypeId)
                            .workflowConfig
                    )
                        .filter(c => c.type == 'meeting')
                        .map(c => Math.round(c.duration / 30)),
                    singlePossibleServiceProvided.id
                )
            ) {
                singlePossibleServiceProvided.serviceType = serviceTypesMap.get(
                    singlePossibleServiceProvided.serviceTypeId
                );
                availableServices.push(singlePossibleServiceProvided);
            }
        });

        return availableServices.sort(
            (a, b) => a.serviceType.order - b.serviceType.order
        );
    }

    getStartDateSet(start: string | Date, end: string | Date) {
        const startDateSet = [];
        let currentStartDate = moment(start);
        const endOfStart = moment(end).subtract(30, 'minutes');
        while (currentStartDate.isSameOrBefore(endOfStart)) {
            startDateSet.push(currentStartDate.toDate());
            currentStartDate = currentStartDate.add(30, 'minutes'); // Add 30 min
        }
        return startDateSet;
    }

    async createTimeslotsBasedOnAvailability() {
        this.createTimeslotsBasedOnAvailabilityWithMentorId(-1, false);
    }

    async createTimeslotsBasedOnAvailabilityWithMentorId(
        mentorId = -1,
        startFromNow = false
    ) {
        const where = mentorId > 0 ? { mentorId } : undefined;
        const allAvailabilities = await this.availabilityRepo.find({
            relations: ['daysOfWeek', 'servicesAccepted'],
            where,
        });

        for (const availability of allAvailabilities) {
            // find next Sunday
            const nextSunday = moment().tz(availability.timezone).startOf('day');
            nextSunday.set(
                'date',
                nextSunday.get('date') + ((7 - nextSunday.get('day')) % 7 || 7)
            );

            const startDate = startFromNow
                ? moment().tz(availability.timezone).startOf('day')
                : nextSunday.clone().add(3, 'weeks');
            const endDate = nextSunday.clone().add(4, 'weeks');
            const currentStartDate = startDate.clone();

            while (currentStartDate.isBefore(endDate)) {
                if (
                    availability.daysOfWeek
                        .map(d => d.value)
                        .includes(currentStartDate.day())
                ) {
                    // create timeslot
                    const astart = moment(availability.start).tz(availability.timezone);
                    const aend = moment(availability.end).tz(availability.timezone);
                    const start = currentStartDate
                        .set('hour', astart.get('hour'))
                        .set('minute', astart.get('minute'))
                        .toDate();
                    const end = currentStartDate
                        .set('hour', aend.get('hour'))
                        .set('minute', aend.get('minute'))
                        .toDate();
                    if (
                        this.isValidTimeForTimeSlot(start.toISOString()) &&
                        this.isValidTimeForTimeSlot(end.toISOString())
                    ) {
                        const startDateSet = this.getStartDateSet(start, end);
                        await this.addTimeSlot(
                            availability.mentorId,
                            startDateSet,
                            availability.servicesAccepted
                        );
                    }
                }
                currentStartDate.add(1, 'day');
            }
        }
    }
}
