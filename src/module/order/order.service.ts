import { ForbiddenException, Injectable } from '@nestjs/common';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { CartItemDto } from './dto/cart.dto';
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

    async generateCart(cart: number[]): Promise<CartItemDto[]> {
        const allServices = await this.serviceRepo.find({
            relations: {
                serviceType: true,
                files: true,
            },
            where: {
                id: In(cart),
            },
        });

        const mentorIds = [...new Set(allServices.map(s => s.mentorId))];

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
        payment_session: string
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

    async updateOrderStatusPaid(order: Order) {
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Paid',
            },
        });
        return await this.orderRepo.save(order);
    }

    async getServicePrice(service: Service, mentor: Mentor, file: File) {
        const hourlySalary = mentor.hourlySalary;
        let price = 0;
        switch (service.serviceType.name.toLowerCase()) {
            case 'resume review':
                price = this.resumeReviewPrice(file?.wordCount || 500, hourlySalary);
                break;
            case 'resume rewrite':
                price = this.resumeRewritePrice(hourlySalary);
                break;
            default:
                price = this.meetingPrice(this.getServiceDuration(service), hourlySalary);
                break;
        }
        return price;
    }

    async generateOrderRequest(orderRequest: any) {
        const retVal = {} as any;
        const service = await this.serviceRepo.findOne({
            where: { id: orderRequest.serviceId },
            relations: {
                serviceType: true,
                mentor: true,
                files: true,
            },
        });
        const mentor = retVal.service.mentor;
        const checkoutResult = orderRequest.checkoutResult;
        const resumeEntityId = checkoutResult.find(cr => cr.type === 'resume').data.id;
        const meetings = checkoutResult
            .filter(cr => cr.type === 'meeting')
            .map(async m => {
                const timeslot = await this.timeslotRepo.findOne({
                    where: { id: m.data.timeslotId },
                });
                return {
                    timeslot,
                    ...this.getStartEnd(service, timeslot, m.data.start),
                };
            });
        return {
            service,
            mentor,
            meetings,
            resumeEntityId,
        };
    }

    getOrderByGoogleDriveFolderId(folderId: string): Promise<Order>{
        return this.orderRepo.findOne({
            where: {
                googleDriveFolderId: folderId,
            },
        });
    }

    async getAll():Promise<Order[]> {
        const order = await this.orderRepo.find({select: ['googleDriveFolderId']});
        return order;
    }


    private getStartEnd(service: Service, timeslot: Timeslot, start: string) {
        const duration = this.getServiceDuration(service);
        const timeslotStart = timeslot.start;
        const actualStart = new Date(start);
        actualStart.setFullYear(
            timeslotStart.getFullYear(),
            timeslotStart.getMonth(),
            timeslotStart.getDate()
        );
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
        const duration = 60;
        const duration1 = (meetingStart.getTime() - timeslot.start.getTime()) / 60000;
        const duration2 = (timeslot.end.getTime() - meetingEnd.getTime()) / 60000;

        const servicesAccepted1 = [...timeslot.servicesAccepted].filter(
            s => duration <= duration1
        );
        const servicesAccepted2 = [...timeslot.servicesAccepted].filter(
            s => duration <= duration2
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

    private resumeReviewPrice = (wordCount, hourlySalary) => {
        let price = 1.5 * hourlySalary;
        const over = wordCount - 500;
        if (over > 0) {
            price += Math.ceil(over / 100) * 0.2 * hourlySalary;
        }
        return price;
    };

    private resumeRewritePrice = hourlySalary => 2.4 * 1.5 * hourlySalary;

    private meetingPrice = (duration, hourlySalary) =>
        1.7 * (duration / 60) * hourlySalary;

    private getServiceDuration = service => {
        switch (service.serviceType.name.toLowerCase()) {
            case 'interview training':
                return 60;
            case 'mock interview - bq':
                return 60;
            case 'mock interview - tech':
                return 90;
            case 'consulting':
                return 60;
            case 'linkedin review':
                return 60;
            default:
                return 0;
        }
    };
}
