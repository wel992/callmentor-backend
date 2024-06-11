import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Notification } from '@/entity/notification.entity';
import { NotificationViewModel } from './dto/notificationViewModel.dto';
import { User } from '@/entity/user.entity';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        @Inject(MailerService)
        private readonly mailerService: MailerService
    ) {}

    /**
     * Get all non-deleted notification records received by the current user
     * @param currentUser
     * @returns a list of NotificationViewModel conatining the notification content and created date
     */
    async getAllNotifications(
        currentUser: CurrentUserType
    ): Promise<NotificationViewModel[]> {
        return await this.notificationRepo.find({
            where: { sendToUserId: currentUser.id, deletedAt: Not(IsNull()) },
        });
    }

    /**
     * Save a new notification record to the database, then send an email.
     * @param userId
     * @param targetUserEmail
     * @param notificationContent
     */
    async writeNotification(
        userId: number,
        targetUserEmail: string,
        notificationContent: string,
        icsString?: string
    ) {
        const notification = new Notification();
        notification.sendFromUserId = userId;
        notification.sendToUserId = (
            await this.userRepo.findOneOrFail({ where: { email: targetUserEmail } })
        ).id;
        notification.notificationContent = notificationContent;
        this.notificationRepo.save(notification);
        let iCalEvent = null;
        if (icsString) {
            iCalEvent = {
                filename: 'invite.ics',
                method: 'request',
                content: icsString,
            };
        }

        const mailOptions = {
            to: targetUserEmail, // list of receivers
            bcc: "info@call-mentor.com",
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'Callmentor Notification', // Subject line
            template: './email_template',
            context: {
                content: notificationContent,
              },
            icalEvent: iCalEvent,
            //attachments: null
        };
        //Send email
        await this.mailerService.sendMail(mailOptions);
    }
}
