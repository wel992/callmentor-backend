import { ForbiddenException, Injectable } from '@nestjs/common';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { BasicCartItemDto, CartItemDto } from './dto/cart.dto';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Order } from '@/entity/order.entity';
import { Meeting } from '@/entity/meeting.entity';
import { calendar_v3 } from '@googleapis/calendar';
import * as moment from 'moment';
import { MeetingStatus } from '@/entity/meetingStatus.entity';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>,
        @InjectRepository(MeetingStatus)
        private readonly meetingStatusRepo: Repository<MeetingStatus>
    ) {}

    async generateCart(cart: BasicCartItemDto[]): Promise<CartItemDto[]> {
        const mentorIds = cart.map(c => c.mentorId);
        const serviceIds = cart.reduce((acc, curr) => {
            acc.push(...curr.items.map(i => i.serviceId));
            return acc;
        }, []);
        const timeslotIds = cart.reduce((acc, curr) => {
            acc.push(...curr.items.map(i => i.timeslotId));
            return acc;
        }, []);

        const mentors = await this.mentorRepo.find({
            relations: {
                user: true,
                jobTitle: true,
                company: true,
                location: true,
            },
            where: {
                id: In(mentorIds),
            },
        });
        const services = await this.serviceRepo.find({
            relations: {
                serviceType: true,
            },
            where: {
                id: In(serviceIds),
            },
        });
        const timeslots = await this.timeslotRepo.find({
            where: {
                id: In(timeslotIds),
            },
        });

        const mentorsDict = mentors.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});
        const servicesDict = services.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});
        const timeslotsDict = timeslots.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});

        return cart.map(c => {
            const retVal = {};
            retVal['mentor'] = mentorsDict[c.mentorId];
            retVal['items'] = c.items.map(i => ({
                service: servicesDict[i.serviceId],
                timeslot: timeslotsDict[i.timeslotId],
                checked: i.checked,
            }));
            return retVal;
        }) as CartItemDto[];
    }

    async createOrder(currentUser: CurrentUserType) {
        const order = new Order();
        order.userId = currentUser.id;
        return await this.orderRepo.save(order);
    }

    generateGoogleCalendarEvent(
        mentor: Mentor,
        currentUser: CurrentUserType,
        service: Service,
        timeslot: Timeslot
    ): calendar_v3.Schema$Event {
        return {
            summary: service.serviceType.name,
            description: service.description,
            start: {
                dateTime: moment(timeslot.start).format(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            end: {
                dateTime: moment(timeslot.end).format(),
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            conferenceData: {
                createRequest: {
                    conferenceSolutionKey: {
                        type: 'hangoutsMeet',
                    },
                    requestId: `dfsdfsdf`,
                },
            },
        };
    }

    generateZoomMeetingInfo(
        mentor: Mentor,
        currentUser: CurrentUserType,
        service: Service,
        timeslot: Timeslot
    ) {
        return {
            topic: service.serviceType.name,
            duration: service.duration,
            start_time: moment(timeslot.start).format('YYYY-MM-DDTHH:mm:SS'),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            type: 2,
        };
    }

    async createMeeting(
        order: Order,
        mentor: Mentor,
        currentUser: CurrentUserType,
        service: Service,
        timeslot: Timeslot,
        meetingUrl: string
    ) {
        let meeting = new Meeting();
        meeting.orderId = order.id;
        meeting.mentorId = mentor.id;
        meeting.menteeId = currentUser.menteeId;
        meeting.serviceId = service.id;
        meeting.timeslotId = timeslot.id;
        meeting.meetingUrl = meetingUrl;
        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        meeting = await this.meetingRepo.save(meeting);

        // mark timeslot as not available
        timeslot.isAvailable = false;
        await this.timeslotRepo.save(timeslot);

        return meeting;
    }

    async getOrderDetails(currentUser: CurrentUserType, orderId: number) {
        const order = await this.orderRepo.findOne({
            where: { id: orderId },
        });
        if (order.userId !== currentUser.id) {
            throw new ForbiddenException('You do not have access!');
        }
        const meetings = await this.meetingRepo.find({
            relations: {
                mentor: true,
                service: true,
                timeslot: true,
                meetingStatus: true,
            },
            where: {
                orderId,
            },
        });
        return {
            order,
            meetings,
        };
    }
}
