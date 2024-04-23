import { ForbiddenException, Injectable } from '@nestjs/common';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, MoreThanOrEqual } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { CartItemDto, OrderRequest } from './dto/cart.dto';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Order } from '@/entity/order.entity';
import { Meeting } from '@/entity/meeting.entity';
import { calendar_v3 } from '@googleapis/calendar';
import * as moment from 'moment';
import { MeetingStatus } from '@/entity/meetingStatus.entity';
import { ZoomMeeting } from '@/entity/zoomMeeting.entity';
import { OrderStatus } from '@/entity/orderStatus.entity';
import { File } from '@/entity/file.entity';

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

    async generateCart(body: { from: string; cart: number[] }): Promise<CartItemDto[]> {
        const { from, cart } = body;
        const allServices = await this.serviceRepo.find({
            relations: {
                serviceType: true,
                files: true,
                timeslotsAvailable: true,
            },
            where: {
                id: In(cart),
                timeslotsAvailable: {
                    start: MoreThanOrEqual(new Date(from)),
                },
            },
        });

        const mentorIds = [...new Set(allServices.map(s => s.mentorId))];

        const mentors = await this.mentorRepo.find({
            relations: {
                user: true,
                location: true,
            },
            where: {
                id: In(mentorIds),
            },
        });

        return mentors.map(mentor => {
            const services = allServices.filter(s => s.mentorId === mentor.id);
            return {
                mentor,
                services,
            };
        });
    }

    async createOrder(
        currentUser: CurrentUserType,
        service: Service,
        googleDriveFolderId: string,
        payment_session: string,
        price: number
    ) {
        const order = new Order();
        order.paymentSession = payment_session;
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Unpaid',
            },
        });
        order.service = service;
        order.mentor = service.mentor;
        order.menteeId = currentUser.menteeId;
        order.googleDriveFolderId = googleDriveFolderId;
        order.totalPrice = price;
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

    generateZoomMeetingInfo(service: Service, start: Date) {
        return {
            topic: service.serviceType.name,
            start_time: moment(start).format('YYYY-MM-DDTHH:mm:SS'),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            type: 2,
        };
    }

    async createMeeting(
        order: Order,
        timeslot: Timeslot,
        zoomMeeting: ZoomMeeting,
        start: Date,
        end: Date
    ) {
        let meeting = new Meeting();
        meeting.orderId = order.id;
        meeting.start = start;
        meeting.end = end;
        meeting.zoomMeetingId = zoomMeeting.id;
        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        meeting = await this.meetingRepo.save(meeting);

        await this.timeslotSplit(timeslot, start, end);

        return meeting;
    }

    async getOrderDetails(currentUser: CurrentUserType, orderId: number) {
        const order = await this.orderRepo.findOne({
            where: { id: orderId },
            relations: {
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        // if (order.userId !== currentUser.id) {
        //     throw new ForbiddenException('You do not have access!');
        // }
        const meetings = await this.meetingRepo.find({
            relations: {
                // mentor: { user: true },
                // service: true,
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

    async getMeetingDetails(meetingId: number) {
        const meeting = await this.meetingRepo.findOne({
            where: { id: meetingId },
            relations: {
                order: { mentee: { user: true }, mentor: { user: true } },
            },
        });
        return meeting;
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
        // if (order.userId !== currentUser.id) {
        //     throw new ForbiddenException('You do not have access!');
        // }
        return order;
    }

    async updateOrderStatus(order: Order, status: string) {
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: status,
            },
        });
        return await this.orderRepo.save(order);
    }

    async getServicePrice(service: Service, file: File) {
        let price = 0;
        switch (service.serviceType.name.toLowerCase()) {
            case 'resume review':
                price = this.resumeReviewPrice(file?.wordCount || 500, service.price);
                break;
            default:
                price = service.price;
                break;
        }
        return parseFloat(price.toFixed(2));
    }

    async generateOrderRequest(orderRequest: OrderRequest) {
        const service = await this.serviceRepo.findOne({
            where: { id: orderRequest.serviceId },
            relations: {
                serviceType: true,
                mentor: { user: true },
                files: true,
            },
        });
        const config = this.getServiceTypeConfig(service);
        const mentor = service.mentor;
        const checkoutResult = orderRequest.checkoutResult;
        const resumeEntityId =
            checkoutResult.find(cr => cr.type === 'resume').data?.id || -1;
        const meetingResults = checkoutResult.filter(cr => cr.type === 'meeting');
        const meetings = [];
        for (const m of meetingResults) {
            const meetingConfig = config.find(
                c => c.type === m.type && c.name === m.name
            );
            const timeslot = await this.timeslotRepo.findOne({
                where: { id: m.data.timeslot.id },
                relations: { servicesAccepted: true },
            });
            meetings.push({
                timeslot,
                ...this.getStartEnd(meetingConfig.duration || 60, m.data.start),
            });
        }
        return {
            service,
            mentor,
            meetings,
            resumeEntityId,
        };
    }

    getOrderByGoogleDriveFolderId(folderId: string): Promise<Order> {
        return this.orderRepo.findOne({
            where: {
                googleDriveFolderId: folderId,
            },
        });
    }

    async getAll(): Promise<Order[]> {
        const order = await this.orderRepo.find({ select: ['googleDriveFolderId'] });
        return order;
    }

    async cancelOrder(order: Order, meetings: Meeting[]) {
        order.orderStatusId = 4; //Cancelled
        meetings.forEach(meeting => {
            meeting.meetingStatusId = 3; //Cancelled
        });
        this.orderRepo.save(order);
        this.meetingRepo.save(meetings);
    }

    async approveOrder(order: Order, meetings: Meeting[]) {
        order.orderStatusId = 2; //Upcoming
        meetings.forEach(meeting => {
            meeting.meetingStatusId = 1; // Upcoming. Probably unchanged
        });
        this.orderRepo.save(order);
        this.meetingRepo.save(meetings);
    }

    async rejectOrder(order: Order, meetings: Meeting[]) {
        order.orderStatusId = 6; //Rejected
        meetings.forEach(meeting => {
            meeting.meetingStatusId = 3; //Cancelled
        });
        this.orderRepo.save(order);
        this.meetingRepo.save(meetings);
    }

    async rescheduleMeeting(meeting: Meeting, newTimeslotId: number, newStart: string) {
        const newTimeslot = await this.timeslotRepo.findOne({
            where: { id: newTimeslotId },
            relations: { servicesAccepted: true },
        });
        const startDate = new Date(newStart);
        const millDuration = meeting.end.getTime() - meeting.start.getTime();
        meeting.start = startDate;
        meeting.end = new Date(startDate.getTime() + millDuration);
        meeting = await this.meetingRepo.save(meeting);
        await this.timeslotSplit(newTimeslot, meeting.start, meeting.end);
        return meeting;
    }

    async hasAccessToOrder(orderId: number, userId: number):Promise<boolean> {
        const order = await this.orderRepo.findOne({
            where: { id: orderId },
            relations: {
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        if (order.mentee.user.id == userId || order.mentor.user.id == userId){
            return true;
        }
        else{
            return false;
        }
    }

    private getStartEnd(duration, start: string) {
        const actualStart = new Date(start);
        const actualEnd = moment(actualStart).add(duration, 'minutes').toDate();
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
        const timeslots = [
            {
                mentorId: timeslot.mentorId,
                start: timeslot.start,
                end: meetingStart,
                servicesAccepted: timeslot.servicesAccepted,
            },
            {
                mentorId: timeslot.mentorId,
                start: meetingEnd,
                end: timeslot.end,
                servicesAccepted: timeslot.servicesAccepted,
            },
        ];

        for (const t of timeslots) {
            if (t.start.getTime() < t.end.getTime()) {
                await this.timeslotRepo.save(t);
            }
        }

        // delete original timeslot
        await this.timeslotRepo.softDelete(timeslot.id);
    }

    private resumeReviewPrice = (wordCount, price) => {
        const over = wordCount - 500;
        const overPricePer100 = Math.round(((0.2 / 1.5) * price) / 5) * 5 - 0.01;
        if (over > 0) {
            const overPrice = Math.ceil(over / 100) * overPricePer100;
            price += overPrice;
        }
        return price;
    };

    private getServiceTypeConfig(service) {
        return JSON.parse(service.serviceType?.workflowConfig);
    }
}
