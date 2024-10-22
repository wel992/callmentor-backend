import { Inject, Injectable } from '@nestjs/common';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, Between } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { CartItemDto, OrderRequest } from './dto/cart.dto';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Order } from '@/entity/order.entity';
import { Meeting } from '@/entity/meeting.entity';
import * as moment from 'moment';
import { MeetingStatus } from '@/entity/meetingStatus.entity';
import { ZoomMeeting } from '@/entity/zoomMeeting.entity';
import { OrderStatus } from '@/entity/orderStatus.entity';
import { File } from '@/entity/file.entity';
import { ServiceService } from '../service/service.service';
import { ReportDto } from './dto/report.dto';
import { Report } from '@/entity/report.entity';
import { ReportStatus } from '@/entity/reportStatus.entity';
import { MailerService } from '@nestjs-modules/mailer';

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
        private readonly orderStatusRepo: Repository<OrderStatus>,
        @InjectRepository(Report)
        private readonly reportRepo: Repository<Report>,
        @InjectRepository(ReportStatus)
        private readonly reportStatusRepo: Repository<ReportStatus>,
        private readonly serviceService: ServiceService,
        @Inject(MailerService)
        private readonly mailerService: MailerService
    ) {}

    stripeFeePercentage = 0.045;

    async generateCart(body: { from: string; cart: number[] }): Promise<CartItemDto[]> {
        const { from, cart } = body;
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
                location: true,
            },
            where: {
                id: In(mentorIds),
            },
        });

        const resultPromise = mentors.map(async mentor => {
            const wantedServices = allServices.filter(s => s.mentorId === mentor.id);
            //Added: Check whether there is available timeslots for the service.
            const availableServices = await this.serviceService.getAvailableServices(
                mentor.id,
                true
            );
            const availableServicesIds = availableServices.map(c => c.id);
            const canDoService = wantedServices.filter(c =>
                availableServicesIds.includes(c.id)
            );
            return {
                mentor: mentor,
                services: canDoService,
            } as CartItemDto;
        });
        const result = await Promise.all(resultPromise);
        //Do not return this mentor if the mentor has no service available in the cart.
        return result.filter(c => c.services.length > 0);
    }

    async createOrder(
        currentUser: CurrentUserType,
        service: Service,
        googleDriveFolderId: string,
        payment_session: string,
        price: number,
        comment: string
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
        order.comment = comment;
        return await this.orderRepo.save(order);
    }

    // generateGoogleCalendarEvent(
    //     mentor: Mentor,
    //     currentUser: CurrentUserType,
    //     service: Service,
    //     timeslot: Timeslot
    // ): calendar_v3.Schema$Event {
    //     return {
    //         summary: service.serviceType.name,
    //         description: service.description,
    //         start: {
    //             dateTime: moment(timeslot.start).format(),
    //             timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    //         },
    //         end: {
    //             dateTime: moment(timeslot.end).format(),
    //             timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    //         },
    //         conferenceData: {
    //             createRequest: {
    //                 conferenceSolutionKey: {
    //                     type: 'hangoutsMeet',
    //                 },
    //                 requestId: `dfsdfsdf`,
    //             },
    //         },
    //     };
    // }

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
        mentorId: number,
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
        //New. Mark slots as unavailable in timeslot entity
        await this.serviceService.bookTimeSlots(start, end, mentorId);
        //Update meeting entity
        meeting = await this.meetingRepo.save(meeting);
        return meeting;
    }

    async getOrderDetails(orderId: number) {
        const order = await this.orderRepo.findOne({
            where: { id: orderId },
            relations: {
                mentee: { user: true },
                mentor: { user: true },
                orderStatus: true,
                meeting: { meetingStatus: true },
                service: { serviceType: true },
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
                order: {
                    mentee: { user: true },
                    mentor: { user: true },
                    service: { serviceType: true },
                },
                meetingStatus: true,
                zoomMeeting: true,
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
                mentor: { user: true },
                mentee: { user: true },
                meeting: true,
                service: { serviceType: true },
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

    getServicePrice(service: Service, file: File) {
        let price = 0;
        switch (service.serviceType.name.toLowerCase()) {
            case 'Resume Polishing (REMOVE FOR NOW)':
                price = this.resumeReviewPrice(file?.wordCount || 500, service.price);
                break;
            default:
                price = service.price;
                break;
        }
        return parseFloat(price.toFixed(2));
    }

    getStripeFee(price: number) {
        return parseFloat((price * this.stripeFeePercentage).toFixed(2));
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
            checkoutResult.find(cr => cr.type === 'resume')?.data?.id || -1;
        const meetingResults = checkoutResult.filter(cr => cr.type === 'meeting');
        const meetings = [];
        for (const m of meetingResults) {
            const meetingConfig = config.find(
                c => c.type === m.type && c.name === m.name
            );
            // const timeslot = await this.timeslotRepo.findOne({
            //     where: { id: m.data.timeslot.id },
            //     relations: { servicesAccepted: true },
            // });
            meetings.push({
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

    async cancelOrder(orderId: number, meetings: Meeting[], softDelete: boolean = false) {
        const order: any = {
            id: orderId,
        };
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Cancelled',
            },
        }); //Cancelled
        if (softDelete) {
            order.deletedAt = new Date(); // Soft delete the order, mostly because it has been cancelled due to unpaid.
        }
        const cancelledMeetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Cancelled',
            },
        });
        const meetingsToSave = [];
        meetings.forEach(meeting => {
            meetingsToSave.push({
                id: meeting.id,
                meetingStatus: cancelledMeetingStatus, //Cancelled
            });
        });
        await this.orderRepo.save(order);
        await this.meetingRepo.save(meetingsToSave);
        meetings.forEach(async meeting => {
            await this.serviceService.releaseTimeSlot(
                meeting.start,
                meeting.end,
                order.mentorId
            );
        });
    }

    async approveOrder(orderId: number, meetings: Meeting[]) {
        const order: any = {
            id: orderId,
        };
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        }); //Upcoming
        const upcomingMeetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        const meetingsToSave = [];
        meetings.forEach(meeting => {
            meetingsToSave.push({
                id: meeting.id,
                meetingStatus: upcomingMeetingStatus, // Upcoming
            });
        });
        await this.orderRepo.save(order);
        await this.meetingRepo.save(meetingsToSave);
    }

    async rejectOrder(orderId: number, meetings: Meeting[]) {
        const order: any = {
            id: orderId,
        };
        order.orderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Rejected',
            },
        }); //Rejected
        const cancelledMeetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Cancelled',
            },
        });
        const meetingsToSave = [];
        meetings.forEach(meeting => {
            meetingsToSave.push({
                id: meeting.id,
                meetingStatus: cancelledMeetingStatus, //Cancelled
            });
        });
        this.orderRepo.save(order);
        this.meetingRepo.save(meetingsToSave);
    }

    async rescheduleMeeting(meeting: Meeting, newStart: string) {
        // const newTimeslot = await this.timeslotRepo.findOne({
        //     where: { id: newTimeslotId },
        //     relations: { servicesAccepted: true },
        // });
        const startDate = new Date(newStart);
        const millDuration = meeting.end.getTime() - meeting.start.getTime();
        meeting.rescheduledStart = startDate;
        meeting.rescheduledEnd = new Date(startDate.getTime() + millDuration);
        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Rescheduling',
            },
        });

        await this.serviceService.bookTimeSlots(
            meeting.rescheduledStart,
            meeting.rescheduledEnd,
            meeting.order.mentorId
        );
        meeting = await this.meetingRepo.save(meeting);

        // meeting.order.orderStatus = await this.orderStatusRepo.findOne({
        //     where: {
        //         name: 'Pending Approval',
        //     },
        // });
        // await this.orderRepo.save(meeting.order);
        //await this.timeslotSplit(newTimeslot, meeting.start, meeting.end);

        return meeting;
    }

    async acceptRescheduledMeeting(meeting: Meeting) {
        //Release timeslot for the old time
        await this.serviceService.releaseTimeSlot(
            meeting.start,
            meeting.end,
            meeting.order.mentorId
        );

        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        meeting.start = meeting.rescheduledStart;
        meeting.end = meeting.rescheduledEnd;
        meeting = await this.meetingRepo.save(meeting);

        // meeting.order.orderStatus = await this.orderStatusRepo.findOne({
        //     where: {
        //         name: 'Upcoming',
        //     },
        // });
        // await this.orderRepo.save(meeting.order);
        return meeting;
    }

    async rejectRescheduledMeeting(meeting: Meeting) {
        //Release timeslot for the new time
        await this.serviceService.releaseTimeSlot(
            meeting.rescheduledStart,
            meeting.rescheduledEnd,
            meeting.order.mentorId
        );
        meeting.meetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        meeting.rescheduledStart = null;
        meeting.rescheduledEnd = null;
        meeting = await this.meetingRepo.save(meeting);

        // meeting.order.orderStatus = await this.orderStatusRepo.findOne({
        //     where: {
        //         name: 'Upcoming',
        //     },
        // });
        // await this.orderRepo.save(meeting.order);
        return meeting;
    }

    async hasAccessToOrder(orderId: number, userId: number): Promise<boolean> {
        const order = await this.orderRepo.findOne({
            where: { id: orderId },
            relations: {
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        if (order.mentee.user.id == userId || order.mentor.user.id == userId) {
            return true;
        } else {
            return false;
        }
    }

    // async getAllOrdersWithFirstMeeingStartRange(startTime:Date, endTime:Date):Promise<Order[]> {
    //     // const order = await this.orderRepo.find({
    //     //     where: { id: orderId },
    //     //     relations: {
    //     //         mentee: { user: true },
    //     //         mentor: { user: true },
    //     //         meeting: true
    //     //     },
    //     // });
    //     // if (order.mentee.user.id == userId || order.mentor.user.id == userId){
    //     //     return true;
    //     // }
    //     // else{
    //     //     return false;
    //     // }

    //     const meetings = await this.meetingRepo.find({
    //         where
    //     })
    // }

    getFirstMeetingStartTimeFromOrder(order: Order): Date {
        const meetings = order.meeting;
        let minDate = new Date(3000, 1, 1); //1000 years later
        meetings.forEach(meeting => {
            if (meeting.start < minDate) {
                minDate = meeting.start;
            }
        });
        return minDate;
    }

    async getNumberOfOrdersFinishedThisMonth(user: CurrentUserType): Promise<number> {
        const mentorRecord = await this.mentorRepo.findOneOrFail({
            where: {
                userId: user.id,
            },
        });
        const now = new Date();
        const firstDayOfThisMonth = new Date();
        firstDayOfThisMonth.setDate(1);
        firstDayOfThisMonth.setHours(0, 0, 0, 0);
        const orderCompletedStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Completed',
            },
        });
        const orders = await this.orderRepo.find({
            where: {
                mentorId: mentorRecord.id,
                completedAt: Between(firstDayOfThisMonth, now),
                orderStatusId: orderCompletedStatus.id,
            },
        });
        return orders.length;
    }

    async createReport(user: CurrentUserType, reportDto: ReportDto) {
        const reportStatuses = await this.reportStatusRepo.find();
        const reportStatus = reportStatuses.find(
            rs => rs.name === (reportDto.ifNeedRefund ? 'pending' : 'resolved')
        );
        const report = await this.reportRepo.save({
            reportStatus,
            ...reportDto,
        });

        // send email to callmentor
        const callmentorReportReceivers = [
            'lishang9412@gmail.com',
            'info@call-mentor.com',
        ];
        const reportContent = JSON.stringify(reportDto);
        const mailOptions = {
            to: callmentorReportReceivers, // list of receivers
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'Callmentor: New Report', // Subject line
            template: './email_template_v2',
            context: {
                content: reportContent,
            },
        };
        this.mailerService.sendMail(mailOptions);

        // send email to mentee
        this.mailerService.sendMail({
            to: user.email,
            bcc: 'info@call-mentor.com',
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'Callmentor: We Have Received Your Report', // Subject line
            template: './email_template_v2',
            context: {
                content:
                    'We have received your report. The Callmentor team is working on processing it and will get back to you as soon as possible.',
            },
        });
        return report;
    }

    private getStartEnd(duration, start: string) {
        const actualStart = new Date(start);
        const actualEnd = moment(actualStart).add(duration, 'minutes').toDate();
        return {
            start: actualStart,
            end: actualEnd,
        };
    }

    // private async timeslotSplit(
    //     timeslot: Timeslot,
    //     meetingStart: Date,
    //     meetingEnd: Date
    // ) {
    //     const timeslots = [
    //         {
    //             mentorId: timeslot.mentorId,
    //             start: timeslot.start,
    //             end: meetingStart,
    //             servicesAccepted: timeslot.servicesAccepted,
    //         },
    //         {
    //             mentorId: timeslot.mentorId,
    //             start: meetingEnd,
    //             end: timeslot.end,
    //             servicesAccepted: timeslot.servicesAccepted,
    //         },
    //     ];

    //     for (const t of timeslots) {
    //         if (t.start.getTime() < t.end.getTime()) {
    //             await this.timeslotRepo.save(t);
    //         }
    //     }

    //     // delete original timeslot
    //     await this.timeslotRepo.softDelete(timeslot.id);
    // }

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
