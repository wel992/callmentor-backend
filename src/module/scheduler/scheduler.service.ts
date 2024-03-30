import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { RealtimeService } from '../realtime/realtime.service';
import { NotificationService } from '../notification/notification.service';
import { CronJob } from 'cron';
import { CurrentUserType } from '@/decorators/currentUserType';
import { MeetingService } from '../meeting/meeting.service';

@Injectable()
export class SchedulerService {
    private readonly logger = new Logger(SchedulerService.name);

    constructor(
        private readonly realtimeService: RealtimeService,
        private readonly notificationService: NotificationService,
        private readonly meetingSerivce: MeetingService
    ) {}

    //For testing only.
    @Cron('0 * * * * *')
    runEverySecondJob() {
        this.logger.log('One minute passed...');
    }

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
}
