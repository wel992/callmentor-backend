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
import { ZoomMeeting } from '@/entity/zoomMeeting.entity';
import { OrderStatus } from '@/entity/orderStatus.entity';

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
        private readonly meetingStatusRepo: Repository<MeetingStatus>,
        @InjectRepository(OrderStatus)
        private readonly orderStatusRepo: Repository<OrderStatus>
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
                location: true,
            },
            where: {
                id: In(mentorIds),
            },
        });
        const services = await this.serviceRepo.find({
            relations: {
                serviceType: true,
                files: true,
            },
            where: {
                id: In(serviceIds),
            },
        });
        const timeslots = await this.timeslotRepo.find({
            relations: {
                servicesAccepted: true,
            },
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
                ...this.getStartEnd(
                    servicesDict[i.serviceId],
                    timeslotsDict[i.timeslotId],
                    i.start
                ),
            }));
            return retVal;
        }) as CartItemDto[];
    }

    async createOrder(currentUser: CurrentUserType, payment_session: string) {
        const order = new Order();
        order.userId = currentUser.id;
        order.paymentSession = payment_session;
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Unpaid',
            },
        });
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
        zoomMeeting: ZoomMeeting,
        start: Date,
        end: Date,
        googleDriveFolderId: string
    ) {
        let meeting = new Meeting();
        meeting.orderId = order.id;
        meeting.mentorId = mentor.id;
        meeting.menteeId = currentUser.menteeId;
        meeting.serviceId = service.id;
        meeting.start = start;
        meeting.end = end;
        meeting.zoomMeetingId = zoomMeeting.id;
        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        meeting.googleDriveFolderId = googleDriveFolderId;
        meeting = await this.meetingRepo.save(meeting);

        await this.timeslotSplit(timeslot, start, end);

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
                mentor: { user: true },
                service: true,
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

    async getOrderByPaymentSessionId(
        currentUser: CurrentUserType,
        paymentSessionId: string
    ) {
        const order = await this.orderRepo.findOne({
            where: { paymentSession: paymentSessionId },
            relations: {
                orderStatus: true,
            },
        });
        if (order.userId !== currentUser.id) {
            throw new ForbiddenException('You do not have access!');
        }
        return order;
    }

    async updateOrderStatusPaid(order: Order) {
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Paid',
            },
        });
        return await this.orderRepo.save(order);
    }

    private getStartEnd(service: Service, timeslot: Timeslot, start: string) {
        const timeslotStart = timeslot.start;
        const actualStart = new Date(start);
        actualStart.setFullYear(
            timeslotStart.getFullYear(),
            timeslotStart.getMonth(),
            timeslotStart.getDate()
        );
        const actualEnd = moment(actualStart).add(service.duration, 'minutes').toDate();
        return {
            start: actualStart,
            end: actualEnd,
        };
    }

    private async timeslotSplit(
        timeslot: Timeslot,
        meetingStart: Date,
        meetingEnd: Date
    ) {
        const duration1 = (meetingStart.getTime() - timeslot.start.getTime()) / 60000;
        const duration2 = (timeslot.end.getTime() - meetingEnd.getTime()) / 60000;

        const servicesAccepted1 = [...timeslot.servicesAccepted].filter(
            s => s.duration <= duration1
        );
        const servicesAccepted2 = [...timeslot.servicesAccepted].filter(
            s => s.duration <= duration2
        );

        const timeslots = [
            {
                mentorId: timeslot.mentorId,
                start: timeslot.start,
                end: meetingStart,
                servicesAccepted: servicesAccepted1,
            },
            {
                mentorId: timeslot.mentorId,
                start: meetingEnd,
                end: timeslot.end,
                servicesAccepted: servicesAccepted2,
            },
        ];

        for (const t of timeslots) {
            if (t.servicesAccepted.length > 0) {
                await this.timeslotRepo.save(t);
            }
        }

        // delete original timeslot
        await this.timeslotRepo.softDelete(timeslot.id);
    }
}
