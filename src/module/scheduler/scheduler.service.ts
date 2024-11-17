import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RealtimeService } from '../realtime/realtime.service';
import { NotificationService } from '../notification/notification.service';
import { InjectRepository } from '@nestjs/typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Between, In, LessThan, LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { StripeService } from '../stripe/stripe.service';
import { Order } from '@/entity/order.entity';
import { Report } from '@/entity/report.entity';
import { OrderService } from '../order/order.service';
import { MeetingStatus } from '@/entity/meetingStatus.entity';
import { Meeting } from '@/entity/meeting.entity';
import { OrderStatus } from '@/entity/orderStatus.entity';
import { ReportStatus } from '@/entity/reportStatus.entity';
import { EventForICS } from '../ics/dto/eventModel.dto';
import { envConfigObj } from '@/config';
import { ServiceService } from '../service/service.service';
import { Mentor } from '@/entity/mentor.entity';
import { Mentee } from '@/entity/mentee.entity';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class SchedulerService {
    private readonly logger = new Logger(SchedulerService.name);

    constructor(
        private readonly realtimeService: RealtimeService,
        private readonly notificationService: NotificationService,
        private readonly stripeServices: StripeService,
        private readonly orderServices: OrderService,
        private readonly serviceService: ServiceService,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
        @InjectRepository(Report)
        private readonly reportRepo: Repository<Report>,
        @InjectRepository(ReportStatus)
        private readonly reportStatusRepo: Repository<ReportStatus>,
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>,
        @InjectRepository(MeetingStatus)
        private readonly meetingStatusRepo: Repository<MeetingStatus>,
        @InjectRepository(OrderStatus)
        private readonly orderStatusRepo: Repository<OrderStatus>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Mentee)
        private readonly menteeRepo: Repository<Mentee>,
        @Inject(MailerService)
        private readonly mailerService: MailerService,
    ) {}

    //For testing only.
    // @Cron('0 * * * * *')
    // runEverySecondJob() {
    //     this.logger.log('One minute passed...');
    // }

    //NOT IN USED. KEEP FOR REFERENCE.
    // createHalfHourNotificationJobToBoth(meetingTime:Date, mentorUserId:number, mentorEmail:string, menteeUserId:number, menteeEmail:string, halfHoursToStartReminderContent: string):CronJob{
    //     meetingTime.setMinutes(meetingTime.getMinutes() - 30);
    //     const job = new CronJob(meetingTime, () => {
    //         this.realtimeService.publishNotificationToUserViaSocket(mentorUserId, halfHoursToStartReminderContent);
    //         this.notificationService.writeNotification(mentorUserId, mentorEmail, halfHoursToStartReminderContent);
    //         this.realtimeService.publishNotificationToUserViaSocket(menteeUserId, halfHoursToStartReminderContent);
    //         this.notificationService.writeNotification(menteeUserId, menteeEmail, halfHoursToStartReminderContent);
    //         this.logger.log('Fired half hour meeting reminder to userId: ' + mentorUserId);
    //         this.logger.log('Fired half hour meeting reminder to userId: ' + menteeUserId);
    //       }
    //     );
    //     return job;
    // }
    @Cron('0 * * * * *')
    async reportScheduler() {
        this.logger.log('Scheduler is running...');
    }

    //At 0 and 30 minutes past the hour
    @Cron('0 */30 * * * *')
    async scanAndSendMeetingReminder() {
        //const meetings = await this.meetingSerivce.getAllMeetingsToBeReminded();
        const queryStartTime = new Date();
        const queryEndTime = new Date();
        queryStartTime.setMinutes(queryStartTime.getMinutes() + 25);
        queryEndTime.setMinutes(queryEndTime.getMinutes() + 35);
        const meetings = await this.meetingRepo.find({
            relations: {
                order: { mentor: { user: true }, mentee: { user: true } },
                meetingStatus: true,
            },
            where: {
                start: Between(queryStartTime, queryEndTime),
                meetingStatus: { name: 'Upcoming' },
            },
        });
        this.logger.log('Start executing 30 minutes meeting reminder job...');
        meetings.forEach(meeting => {
            //Generate Meeting Event ics file
            const event: EventForICS = {
                id: meeting.id,
                title:
                    'Callmentor meeting between ' +
                    meeting.order.mentor.user.firstName +
                    ' ' +
                    meeting.order.mentor.user.lastName +
                    ' and ' +
                    meeting.order.mentee.user.firstName +
                    ' ' +
                    meeting.order.mentee.user.lastName,
                description: '',
                startUTC: meeting.start,
                endUTC: meeting.end,
                mentorName:
                    meeting.order.mentor.user.firstName +
                    ' ' +
                    meeting.order.mentor.user.lastName,
                menteeName:
                    meeting.order.mentee.user.firstName +
                    ' ' +
                    meeting.order.mentee.user.lastName,
                mentorEmail: meeting.order.mentor.user.email,
                menteeEmail: meeting.order.mentee.user.email,
            };
            const mentorUser = meeting.order.mentor.user;
            const menteeUser = meeting.order.mentee.user;
            const linkMentee = `${envConfigObj().general.frontendHost}/#/cospace`;
            const linkMentor = `${envConfigObj().general.frontendHost}/#/mentor/cospace`;
            const toMentorMessage = `Your meeting with ${menteeUser.firstName} ${menteeUser.lastName} will begin in 30 minutes. You can check the meeting details and documents in <a href="${linkMentor}" target="_blank">Cospace</a>. `;
            const toMenteeMessage = `Your meeting with ${mentorUser.firstName} ${mentorUser.lastName} will begin in 30 minutes. You can check the meeting details and documents in <a href="${linkMentee}" target="_blank">Cospace</a>. `;
            const meetingLinkMentor = `${envConfigObj().general.frontendHost}/#/mentor/zoom-meeting/${meeting.id}`;
            const meetingLinkMentee = `${envConfigObj().general.frontendHost}/#/zoom-meeting/${meeting.id}`;
            //To mentor
            this.realtimeService.publishNotificationToUserViaSocket(
                mentorUser.id,
                toMentorMessage
            );
            this.notificationService.writeNotification(
                mentorUser.id,
                mentorUser.email,
                toMentorMessage,
                [event],
                meetingLinkMentor
            );
            //To mentee
            this.realtimeService.publishNotificationToUserViaSocket(
                menteeUser.id,
                toMenteeMessage
            );
            this.notificationService.writeNotification(
                menteeUser.id,
                menteeUser.email,
                toMenteeMessage,
                [event],
                meetingLinkMentee
            );
            this.logger.log(
                'Meeting ID: ' +
                    meeting.id +
                    '. Reminder has been sent to mentor and mentee.'
            );
        });
        this.logger.log('Executed 30 minutes meeting reminder job.');
    }

    //At 0 and 30 minutes past the hour
    @Cron('0 */30 * * * *')
    async scanAndCompleteMeeting() {
        this.logger.log('Start executing 30 minutes scan and complete meeting job...');
        const queryStartTime = new Date();
        const queryEndTime = new Date();
        queryStartTime.setMinutes(queryStartTime.getMinutes() - 5);
        queryEndTime.setMinutes(queryEndTime.getMinutes() + 5);

        const upcomingMeetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        const completedMeetingStatus = await this.meetingStatusRepo.findOne({
            where: {
                name: 'Completed',
            },
        });

        const meetings = await this.meetingRepo.find({
            where: {
                end: Between(queryStartTime, queryEndTime),
                meetingStatusId: upcomingMeetingStatus.id,
            },
        });

        meetings.forEach(meeting => {
            meeting.meetingStatusId = completedMeetingStatus.id;
        });
        this.meetingRepo.save(meetings);
        this.logger.log('Executed 30 minutes scan and complete meeting job.');
    }

    //At 0 and 30 minutes past the hour
    //Automatically reject meeting rescheduling request, if the original start time, or the new requested start time, is no more than 2 hours left.
    @Cron('0 */30 * * * *')
    async scanAndRejectMeetingReschedulingRequest() {
        this.logger.log(
            'Started 30 minutes scan and reject meeting rescheduling request job.'
        );
        //const meetings = await this.meetingSerivce.getAllMeetingsRescheduledRequestsToBeRejected();
        const nowTime = new Date();
        const queryStartTime = new Date();
        queryStartTime.setHours(queryStartTime.getHours() + 2);
        const meetings = await this.meetingRepo.find({
            relations: {
                order: { mentor: { user: true }, mentee: { user: true } },
                meetingStatus: true,
            },
            where: [
                { start: Between(nowTime, queryStartTime) },
                { rescheduledStart: Between(nowTime, queryStartTime) },
            ],
        });
        meetings.forEach(async meeting => {
            if (meeting.meetingStatus.name == 'Rescheduling') {
                await this.orderServices.rejectRescheduledMeeting(meeting);

                //Generate Meeting Event ics file
                const event: EventForICS = {
                    id: meeting.id,
                    title:
                        'Callmentor meeting between ' +
                        meeting.order.mentor.user.firstName +
                        ' ' +
                        meeting.order.mentor.user.lastName +
                        ' and ' +
                        meeting.order.mentee.user.firstName +
                        ' ' +
                        meeting.order.mentee.user.lastName,
                    description: '',
                    startUTC: meeting.start,
                    endUTC: meeting.end,
                    mentorName:
                        meeting.order.mentor.user.firstName +
                        ' ' +
                        meeting.order.mentor.user.lastName,
                    menteeName:
                        meeting.order.mentee.user.firstName +
                        ' ' +
                        meeting.order.mentee.user.lastName,
                    mentorEmail: meeting.order.mentor.user.email,
                    menteeEmail: meeting.order.mentee.user.email,
                };
                //Let both mentee and mentor know that the rescheduling request has been automatically rejected
                const linkMentor = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${meeting.order.id}`;
                const linkMentee = `${envConfigObj().general.frontendHost}/#/order-details/${meeting.order.id}`;
                const notificationContentMentor = `The meeting reschedule request has been automatically rejected by Callmentor as it was not accepted or declined by the mentor 2 hours before the original start time. The meeting will starts at the original time as shown above. Please go to <a href="${linkMentor}" target="_blank">order</a> and check details.`;
                const notificationContentMentee = `The meeting reschedule request has been automatically rejected by Callmentor as it was not accepted or declined by the mentor 2 hours before the original start time. The meeting will starts at the original time as shown above. Please go to <a href="${linkMentee}" target="_blank">order</a> and check details.`;
                const meetingLinkMentor = `${envConfigObj().general.frontendHost}/#/mentor/zoom-meeting/${meeting.id}`;
                const meetingLinkMentee = `${envConfigObj().general.frontendHost}/#/zoom-meeting/${meeting.id}`;
                this.realtimeService.publishNotificationToUserViaSocket(
                    meeting.order.mentee.userId,
                    notificationContentMentee
                );
                this.notificationService.writeNotification(
                    meeting.order.mentee.userId,
                    meeting.order.mentee.user.email,
                    notificationContentMentee,
                    [event],
                    meetingLinkMentee
                );
                this.realtimeService.publishNotificationToUserViaSocket(
                    meeting.order.mentor.userId,
                    notificationContentMentor
                );
                this.notificationService.writeNotification(
                    meeting.order.mentor.userId,
                    meeting.order.mentor.user.email,
                    notificationContentMentor,
                    [event],
                    meetingLinkMentor
                );
            }
        });
        this.logger.log(
            'Executed 30 minutes scan and reject meeting rescheduling request job.'
        );
    }

    //At 0 and 30 minutes past the hour
    //Automatically cancel the order if the mentor has not accept the order 12 hours before the first meeting starts.
    //Issue full refund to the mentee.
    @Cron('0 */30 * * * *')
    async scanAndCancelOrderIfNotApproved() {
        this.logger.log('Started 30 minutes scan and cancel not approved orders job.');

        const halfDayLater = new Date();
        halfDayLater.setHours(halfDayLater.getHours() + 12);

        const includedMeetingStatus = await this.meetingStatusRepo.find({
            where: {
                name: In(['Upcoming', 'Rescheduling']),
            },
        });
        const includedMeetingStatusId = includedMeetingStatus.map(element => element.id);
        const meetingsNotEnded = await this.meetingRepo.find({
            where: {
                meetingStatusId: In(includedMeetingStatusId),
                start: LessThan(halfDayLater),
            },
        });
        const ordersIdToBeExamine = new Set(
            meetingsNotEnded.map(meeting => meeting.orderId)
        ); //Remove duplicates
        const ordersToBeExamine = await this.orderRepo.find({
            where: {
                id: In(Array.from(ordersIdToBeExamine)),
            },
            relations: {
                meeting: true,
                orderStatus: true,
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        ordersToBeExamine.forEach(order => {
            if (
                this.orderServices.getFirstMeetingStartTimeFromOrder(order) <
                    halfDayLater &&
                order.orderStatus.name == 'Pending Approval'
            ) {
                //Cancel,
                this.orderServices.cancelOrder(order.id, order.meeting);
                //full refund
                this.stripeServices.menteeRefund(order.paymentSession);
                //Notify mentor and mentee
                const linkMentor = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${order.id}`;
                const linkMentee = `${envConfigObj().general.frontendHost}/#/order-details/${order.id}`;
                const notificationContentMentor = `We apologize, but your order has been automatically canceled by Callmentor because the meeting is only 12 hours away and you have not given approval. Click <a href="${linkMentor}" target="_blank">here</a> to check the order details.`;
                const notificationContentMentee = `We apologize, but your order has been automatically canceled by Callmentor because the meeting is only 12 hours away and the mentor has not given their approval. Click <a href="${linkMentee}" target="_blank">here</a> to check the order details.`;
                this.realtimeService.publishNotificationToUserViaSocket(
                    order.mentee.userId,
                    notificationContentMentee
                );
                this.notificationService.writeNotification(
                    order.mentee.userId,
                    order.mentee.user.email,
                    notificationContentMentee
                );
                this.realtimeService.publishNotificationToUserViaSocket(
                    order.mentor.userId,
                    notificationContentMentor
                );
                this.notificationService.writeNotification(
                    order.mentor.userId,
                    order.mentor.user.email,
                    notificationContentMentor
                );
            }
        });
        this.logger.log('Executed 30 minutes scan and cancel not approved orders job.');
    }

    //At 0 and 30 minutes past the hour
    //Notify the mentor if the first meeting is 24 hours ahead, but the mentor has not approve the order yet.
    //Notify the mentor if the first meeting is 24 hours ahead if the mentor has it approved.
    @Cron('0 */30 * * * *')
    async scanAndNotifyMentorOrder24HoursToApproveOrUpcoming() {
        this.logger.log(
            'Started 30 minutes scan and remind mentor an upcoming meeting, or to approved orders before 24 hours job.'
        );
        const oneDayLater15MinLater = new Date();
        oneDayLater15MinLater.setHours(oneDayLater15MinLater.getHours() + 24);
        oneDayLater15MinLater.setMinutes(oneDayLater15MinLater.getMinutes() + 15);
        const oneDayLater15MinEarlier = new Date();
        oneDayLater15MinEarlier.setHours(oneDayLater15MinEarlier.getHours() + 24);
        oneDayLater15MinEarlier.setMinutes(oneDayLater15MinEarlier.getMinutes() - 15);
        const includedMeetingStatus = await this.meetingStatusRepo.find({
            where: {
                name: In(['Upcoming', 'Rescheduling']),
            },
        });
        const includedMeetingStatusId = includedMeetingStatus.map(element => element.id);
        const meetingsNotEnded = await this.meetingRepo.find({
            where: {
                meetingStatusId: In(includedMeetingStatusId),
                start: Between(oneDayLater15MinEarlier, oneDayLater15MinLater),
            },
        });
        const ordersIdToBeExamine = new Set(
            meetingsNotEnded.map(meeting => meeting.orderId)
        ); //Remove duplicates
        const ordersToBeExamine = await this.orderRepo.find({
            where: {
                id: In(Array.from(ordersIdToBeExamine)),
            },
            relations: {
                meeting: true,
                orderStatus: true,
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        ordersToBeExamine.forEach(order => {
            if (
                this.orderServices.getFirstMeetingStartTimeFromOrder(order) <
                    oneDayLater15MinLater &&
                this.orderServices.getFirstMeetingStartTimeFromOrder(order) >
                    oneDayLater15MinEarlier &&
                order.orderStatus.name == 'Pending Approval'
            ) {
                //Notify mentor
                const link = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${order.id}`;
                const notificationContent = `Reminder: There is an order with ${order.mentee.user.firstName} ${order.mentee.user.lastName} pending approval. Please go to <a href="${link}" target="_blank">order</a> and confirm the order; otherwise, it will be automatically canceled 12 hours before the first meeting.`;
                this.realtimeService.publishNotificationToUserViaSocket(
                    order.mentor.userId,
                    notificationContent
                );
                this.notificationService.writeNotification(
                    order.mentor.userId,
                    order.mentor.user.email,
                    notificationContent
                );
            }
            if (
                this.orderServices.getFirstMeetingStartTimeFromOrder(order) <
                    oneDayLater15MinLater &&
                this.orderServices.getFirstMeetingStartTimeFromOrder(order) >
                    oneDayLater15MinEarlier &&
                order.orderStatus.name == 'Upcoming'
            ) {
                //Generate Meeting Event ics file
                const events: EventForICS[] = [];
                const meetings = order.meeting;
                meetings.forEach(meeting => {
                    const event: EventForICS = {
                        id: meeting.id,
                        title:
                            'Callmentor meeting between ' +
                            order.mentor.user.firstName +
                            ' ' +
                            order.mentor.user.lastName +
                            ' and ' +
                            order.mentee.user.firstName +
                            ' ' +
                            order.mentee.user.lastName,
                        description: '',
                        startUTC: meeting.start,
                        endUTC: meeting.end,
                        mentorName:
                            order.mentor.user.firstName +
                            ' ' +
                            order.mentor.user.lastName,
                        menteeName:
                            order.mentee.user.firstName +
                            ' ' +
                            order.mentee.user.lastName,
                        mentorEmail: order.mentor.user.email,
                        menteeEmail: order.mentee.user.email,
                    };
                    events.push(event);
                });
                //Notify mentor and mentee
                const linkMentor = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${order.id}`;
                const linkMentee = `${envConfigObj().general.frontendHost}/#/order-details/${order.id}`;
                const notificationContentMentor = `Reminder: Your meeting with mentee ${order.mentee.user.firstName} ${order.mentee.user.lastName} will start in 24 hours. You can check the event at <a href="${linkMentor}" target="_blank">order</a>.`;
                const notificationContentMentee = `Reminder: Your meeting with mentor ${order.mentor.user.firstName} ${order.mentor.user.lastName} will start in 24 hours. You can check the event at <a href="${linkMentee}" target="_blank">order</a>.`;
                const earliestMeeting = meetings.sort(function(a,b){return a.start.getTime() - b.start.getTime()})[0];
                const meetingLinkMentor = `${envConfigObj().general.frontendHost}/#/mentor/zoom-meeting/${earliestMeeting.id}`;
                const meetingLinkMentee = `${envConfigObj().general.frontendHost}/#/zoom-meeting/${earliestMeeting.id}`;
                this.realtimeService.publishNotificationToUserViaSocket(
                    order.mentor.userId,
                    notificationContentMentor
                );
                this.notificationService.writeNotification(
                    order.mentor.userId,
                    order.mentor.user.email,
                    notificationContentMentor,
                    events,
                    meetingLinkMentor
                );
                this.realtimeService.publishNotificationToUserViaSocket(
                    order.mentee.userId,
                    notificationContentMentee
                );
                this.notificationService.writeNotification(
                    order.mentee.userId,
                    order.mentee.user.email,
                    notificationContentMentee,
                    events,
                    meetingLinkMentee
                );
            }
        });
        this.logger.log(
            'Executed 30 minutes scan and remind mentor an upcoming meeting, or to approved orders before 24 hours job.'
        );
    }

    //Run Daily at 00:00 UTC
    //Hard delete time slots ending between now and 24 hours ago, in case more and more tasks to do.
    @Cron('0 0 0 * * *')
    async softDeleteOldTimeSlot() {
        this.logger.log('Started delete old time slots job.');
        const halfHourAgo = new Date();
        halfHourAgo.setMinutes(halfHourAgo.getMinutes() - 30);
        const recordsToBeDeleted = await this.timeslotRepo.find({
            where: { start: LessThanOrEqual(halfHourAgo)},
        });
        await this.timeslotRepo.remove(recordsToBeDeleted);
        this.logger.log(
            'Executed delete old time slots job. ' +
                recordsToBeDeleted.length +
                ' timeslots deleted.'
        );
    }

    //At 0 and 30 minutes past the hour
    @Cron('0 */30 * * * *')
    async scanAndMarkOrderAsEnded() {
        this.logger.log('Started 30 minutes order ended scan job.');
        const nowTime = new Date();
        const upcomingOrderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Upcoming',
            },
        });
        const endedOrderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Ended',
            },
        });
        const allOrders = await this.orderRepo.find({
            where: { orderStatusId: upcomingOrderStatus.id },
            relations: {
                mentor: { user: true },
                mentee: { user: true },
            },
        }); //Upcoming
        allOrders.forEach(async order => {
            const orderDetail = await this.orderServices.getOrderDetails(order.id);
            const meetings = orderDetail.meetings;
            let orderEnded = true;
            meetings.forEach(meeting => {
                if (meeting.end > nowTime) {
                    orderEnded = false;
                    return;
                }
            });
            if (orderEnded) {
                order.orderStatus = endedOrderStatus; //Ended
                order.endedAt = nowTime;
                this.orderRepo.save(order);
                this.logger.log('Order No.' + order.id + ' has ended.');

                const mentorName = `${order.mentor.user.firstName} ${order.mentor.user.lastName}`;
                const orderLink = `${envConfigObj().general.frontendHost}/#/order-details/${order.id}`;
                const notificationContent = `If you enjoyed this service, please leave a <a href="${orderLink}?action=review" target="_blank">review</a> for ${mentorName}. We really care about your experience as a mentee. Please <a href="${orderLink}?action=report" target="_blank">report</a> any issues if you were not satisfied with ${mentorName}'s service.`;
                this.notificationService.writeNotification(
                    orderDetail.order.mentee.user.id,
                    orderDetail.order.mentee.user.email,
                    notificationContent
                );
            }
        });
        this.logger.log('Executed 30 minutes order ended scan job.');
    }

    //At 0 and 30 minutes past the hour
    //Check unpaid order over 20 minutes and cancel them
    @Cron('0 */30 * * * *')
    async scanAndCancelUnpaidOrder() {
        this.logger.log('Started 30 minutes cancel unpaid order job.');
        const twentyMinutesAgo = new Date();
        twentyMinutesAgo.setMinutes(twentyMinutesAgo.getMinutes() - 20);
        const unpaidOrderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Unpaid',
            },
        });
        const orders = await this.orderRepo.find({
            where: {
                createdAt: LessThan(twentyMinutesAgo),
                orderStatusId: unpaidOrderStatus.id,
            },
            relations: {
                meeting: true,
                mentee: { user: true },
                mentor: { user: true },
            },
        });
        orders.forEach(order => {
            //Cancel,
            this.orderServices.cancelOrder(order.id, order.meeting, true);
            //NO NEED TO Notify mentor and mentor
            // const notificationContent =
            //     'An order has been automatically cancelled by Callmentor. The mentee did not finish the payment within allowable time.';
            // this.realtimeService.publishNotificationToUserViaSocket(
            //     order.mentee.userId,
            //     notificationContent
            // );
            // this.notificationService.writeNotification(
            //     order.mentee.userId,
            //     order.mentee.user.email,
            //     notificationContent
            // );
            // this.realtimeService.publishNotificationToUserViaSocket(
            //     order.mentor.userId,
            //     notificationContent
            // );
            // this.notificationService.writeNotification(
            //     order.mentor.userId,
            //     order.mentor.user.email,
            //     notificationContent
            // );
            this.logger.log('Cancelled order ' + order.id + ' due to 20 minutes unpaid.');
        });
        this.logger.log('Executed 30 minutes cancel unpaid order job.');
    }

    //Run Daily at 00:00 UTC
    //Transfer money to mentor's Stripe accounts -- without setting up any payouts.
    @Cron('0 0 0 * * *')
    async dailyTransferMoneyForMentor() {
        this.logger.log('Started daily money transfer job...');
        const endedOrderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Ended',
            },
        });
        const completedOrderStatus = await this.orderStatusRepo.findOne({
            where: {
                name: 'Completed',
            },
        });

        const dateOffset = 24 * 60 * 60 * 1000 * 7; //7 days
        const SevenDaysAgo = new Date();
        SevenDaysAgo.setTime(SevenDaysAgo.getTime() - dateOffset); //7 days ago

        const allEnded7DaysAgoOrders = await this.orderRepo.find({
            where: { 
                orderStatusId: endedOrderStatus.id,
                endedAt: LessThan(SevenDaysAgo)
            },
        }); //Find orders with Ended status and have been ended for more than 7 days
        
        allEnded7DaysAgoOrders.forEach(async order => {
            //Check if there are report
            const report = await this.reportRepo.findOne({
                where: { orderId: order.id },
            });
            //If there is no report.
            // If the order has report, do not automate the transfer here. Need manual handling.
            if (!report) {
                if (order.totalPrice > 0) {
                    //Issue the transfer
                    try{
                        await this.stripeServices.sendMoneyToMentor(
                            order.totalPrice, // now no Commission fee.
                            order.mentorId
                        );
                        //Mark this order from Ended to Completed
                        order.orderStatus = completedOrderStatus; //completed
                        order.completedAt = new Date();
                        this.orderRepo.save(order);
                        this.logger.log(
                            'Sent ' +
                                order.totalPrice +
                                '$ to mentor: ' +
                                order.mentorId +
                                '.'
                        );
                        this.logger.log('Order No.' + order.id + ' has completed.');
                    }
                    catch(e){
                        this.logger.error("Exception when executing daily money transfer job: orderId " + order.id + "; message: "  + e.message);
                        return;
                    }
                } 
            }
        });
        this.logger.log('Executed daily money transfer job.');
    }

    //Run Monthly on 28th at 00:00 UTC
    //Create payouts to send money from mentor's Stripe accounts to their bank accounts.
    // @Cron('0 0 0 28 * *')
    // async monthlyPayoutsForMentor() {
    //     this.logger.log('Started monthly payout job.');

    //     const allMentors = await this.mentorRepo.find({
    //         relations: {
    //             user: true,
    //         },
    //     });
    //     const link = `${envConfigObj().general.frontendHost}/#/mentor/`;
    //     allMentors.forEach(mentor => {
    //         const emailContent = `Dear ${mentor.user.firstName} ${mentor.user.lastName}, this is your monthly payment notification from Callmentor. Your earnings from the Callmentor platform will be deposited into your bank account. Click <a href="${link}" target="_blank">here</a> to review your dashboard. Thank you for supporting Callmentor!`;
    //         this.stripeServices.sendAllPayoutToMentor(mentor.userId);
    //         this.notificationService.writeNotification(
    //             mentor.userId,
    //             mentor.user.email,
    //             emailContent
    //         );
    //     });
    //     this.logger.log('Executed monthly payout job.');
    // }

    @Cron('0 0 0 28 * *')
    async createTimeslotsBasedOnAvailability() {
        this.logger.log('Started Create Timeslots Based On Availability job.');

        await this.serviceService.createTimeslotsBasedOnAvailability();

        this.logger.log('Executed Create Timeslots Based On Availability job.');
    }

    //At 00:00 every Sunday
    @Cron('0 0 0 * * 7')
    async sendWeeklyReport() {
        this.logger.log('Start executing weekly report job...');
        const dateOffset = 24 * 60 * 60 * 1000 * 7; //7 days
        const SevenDaysAgo = new Date();
        SevenDaysAgo.setTime(SevenDaysAgo.getTime() - dateOffset); //7 days ago
        const weeklyNewOrderNumber = await this.orderRepo.count({
            where: { 
                createdAt: MoreThan(SevenDaysAgo)
            },
        });
        const weeklyNewMentorNumber = await this.mentorRepo.count({
            where: { 
                createdAt: MoreThan(SevenDaysAgo)
            },
        });
        const weeklyNewMenteeNumber = await this.menteeRepo.count({
            where: { 
                createdAt: MoreThan(SevenDaysAgo)
            },
        });
        const targetUserEmail = ['info@call-mentor.com', 'lishang9412@gmail.com'];
        const mailOptions = {
            to: targetUserEmail, // list of receivers
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'Callmentor Weekly Report', // Subject line
            template: './email_template_v2',
            context: {
                content: `<p>WeeklyNewOrderNumber: ${weeklyNewOrderNumber}; WeeklyNewMentorNumber: ${weeklyNewMentorNumber}; weeklyNewMenteeNumber: ${weeklyNewMenteeNumber}.</p>`,
            },
        };
        //Send email
        await this.mailerService.sendMail(mailOptions);

        this.logger.log('Executed weekly report job.');
    }
}
