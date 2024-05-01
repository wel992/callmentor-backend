import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RealtimeService } from '../realtime/realtime.service';
import { NotificationService } from '../notification/notification.service';
import { MeetingService } from '../meeting/meeting.service';
import { InjectRepository } from '@nestjs/typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Between, In, LessThan, Repository } from 'typeorm';
import { StripeService } from '../stripe/stripe.service';
import { Mentor } from '@/entity/mentor.entity';
import { Order } from '@/entity/order.entity';
import { Report } from '@/entity/report.entity';
import { OrderService } from '../order/order.service';
import { now } from 'moment';

@Injectable()
export class SchedulerService {
    private readonly logger = new Logger(SchedulerService.name);

    constructor(
        private readonly realtimeService: RealtimeService,
        private readonly notificationService: NotificationService,
        private readonly meetingSerivce: MeetingService,
        private readonly stripeServices: StripeService,
        private readonly orderServices: OrderService,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
        @InjectRepository(Report)
        private readonly reportRepo: Repository<Report>,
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

    //At 0 and 30 minutes past the hour
    @Cron('0 */30 * * * *')
    async scanAndSendMeetingReminder() {
        const meetings = await this.meetingSerivce.getAllMeetingsToBeReminded();
        this.logger.log('Start executing 30 minutes meeting reminder job...');
        meetings.forEach(meeting => {
            const mentorUser = meeting.order.mentor.user;
            const menteeUser = meeting.order.mentee.user;
            const toMentorMessage =
                'Your meeting with ' +
                menteeUser.firstName +
                ' ' +
                menteeUser.lastName +
                ' will begin in 30 minutes';
            const toMenteeMessage =
                'Your meeting with ' +
                mentorUser.firstName +
                ' ' +
                mentorUser.lastName +
                ' will begin in 30 minutes';
            //To mentor
            this.realtimeService.publishNotificationToUserViaSocket(
                mentorUser.id,
                toMentorMessage
            );
            this.notificationService.writeNotification(
                mentorUser.id,
                mentorUser.email,
                toMentorMessage
            );
            //To mentee
            this.realtimeService.publishNotificationToUserViaSocket(
                menteeUser.id,
                toMenteeMessage
            );
            this.notificationService.writeNotification(
                menteeUser.id,
                menteeUser.email,
                toMenteeMessage
            );
            this.logger.log(
                'Meeting ID: ' +
                    meeting.id +
                    '. Reminder has been sent to mentor and mentee.'
            );
        });
        this.logger.log('Executed 30 minutes meeting reminder job.');
    }

    //Run Daily at 00:00 UTC
    //Only soft delete time slots ending between now and 24 hours ago, in case more and more tasks to do.
    @Cron('0 0 0 * * *')
    async softDeleteOldTimeSlot() {
        const now = new Date();
        const oneDayAgo = new Date();
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);
        const recordsToBeDeleted = await this.timeslotRepo.find({
            where: { end: Between(oneDayAgo, now), deletedAt: null },
        });
        const numOfRecordsToBeDeleted = recordsToBeDeleted.length;
        recordsToBeDeleted.forEach(record => {
            record.deletedAt = now;
        });
        this.timeslotRepo.save(recordsToBeDeleted);
        this.logger.log(
            'Executed soft delete old time slots job. ' +
                numOfRecordsToBeDeleted +
                ' timeslots deleted.'
        );
    }


    
    //At 0 and 30 minutes past the hour
    @Cron('0 */30 * * * *')
    async scanAndMarkOrderAsEnded() {
        this.logger.log('------------------------------------------');
        this.logger.log('Started 30 minutes order ended scan job.');
        const nowTime = new Date();
        const allOrders = await this.orderRepo.find({where:{orderStatusId: In([2, 5])}}) //Upcoming, Pending Approval
        allOrders.forEach(async order => {
            const orderDetail = await this.orderServices.getOrderDetails(order.id)
            const meetings = orderDetail.meetings;
            var orderEnded = true;
            meetings.forEach(meeting => {
                if(meeting.end > nowTime){
                    orderEnded = false;
                    return;
                }
            });
            if(orderEnded){
                order.orderStatusId = 3; //Ended
                order.endedAt = nowTime;
                this.orderRepo.save(order);
                this.logger.log('Order No.' + order.id + ' has ended.');
            }
        });
        this.logger.log('Executed 30 minutes order ended scan job.');
        this.logger.log('------------------------------------------');
    }



    //Run Daily at 00:00 UTC
    //Transfer money to mentor's Stripe accounts -- without setting up any payouts.
    @Cron('0 0 0 * * *')
    async dailyTransferMoneyForMentor() {
        this.logger.log('------------------------------------------');
        this.logger.log('Started daily money transfer job...');
        const allEndedOrders = await this.orderRepo.find({where:{orderStatusId: In([3])}}) //Find orders with Ended status
        var dateOffset = (24*60*60*1000) * 3; //3 days
        var threeDaysAgo = new Date();
        threeDaysAgo.setTime(threeDaysAgo.getTime() - dateOffset); //Three days ago
        allEndedOrders.forEach(async order => {
            if(order.endedAt < threeDaysAgo){
                //Check if there are pending report
                const report = await this.reportRepo.findOne({where:{orderId: order.id}});
                //If there is no report or the report status is resolved.
                if(!report || report.reportStatusId == 2){
                    //Issue the transfer
                    await this.stripeServices.sendMoneyToMentor(order.totalPrice * 0.8, order.mentorId); //Send 80% of the total price to mentor
                    //Mark this order from Ended to Completed
                    order.orderStatusId = 7 //completed
                    this.orderRepo.save(order);
                    this.logger.log('Sent ' + order.totalPrice * 0.8 + '$ to mentor: ' + order.mentorId + '.');
                    this.logger.log('Order No.' + order.id + ' has ended.');
                }
            }
        });
        this.logger.log('Executed daily money transfer job.');
        this.logger.log('------------------------------------------');
    }


    //Run Monthly on 28th at 00:00 UTC
    //Create payouts to send money from mentor's Stripe accounts to their bank accounts.
    @Cron('0 0 0 28 * *')
    async monthlyPayoutsForMentor() {
        this.logger.log('------------------------------------------');
        this.logger.log('Started monthly payout job.');
        
        const allMentors = await this.mentorRepo.find({
            relations: {
                user: true,
            }
        });
        const emailContent = "Dear mentor, this is a monthly payment notification from Callmentor. Your income from Callmentor platform as a mentor will be deposited to your bank account. Thanks for supporting Callmentor!"
        allMentors.forEach(mentor => {
            this.stripeServices.sendAllPayoutToMentor(mentor.userId);
            this.notificationService.writeNotification(mentor.userId, mentor.user.email, emailContent);
        });
        this.logger.log('Executed monthly payout job.');
        this.logger.log('------------------------------------------');
    }
}
