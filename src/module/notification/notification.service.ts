import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Notification } from '@/entity/notification.entity';
import { NotificationViewModel } from './dto/notificationViewModel.dto';
import { User } from '@/entity/user.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { EventForICS } from '../ics/dto/eventModel.dto';
import { IcsService } from '../ics/ics.service';
import { envConfigObj } from '@/config';

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,
        @InjectRepository(User)
        private readonly userRepo: Repository<User>,
        @Inject(MailerService)
        private readonly mailerService: MailerService,
        private readonly icsService: IcsService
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
        events?: EventForICS[],
        callLink?: string
    ) {
        const notification = new Notification();
        notification.sendFromUserId = userId;
        notification.sendToUserId = (
            await this.userRepo.findOneOrFail({ where: { email: targetUserEmail } })
        ).id;
        notification.notificationContent = notificationContent;
        this.notificationRepo.save(notification);

        if (callLink) {
            notificationContent =
                `<p>` +
                notificationContent +
                `</p>
            <div style="margin:0 auto;min-width:320px;max-width:500px;word-wrap:break-word;word-break:break-word;background-color:transparent">
            <div style="border-collapse:collapse;display:table;width:100%;background-color:transparent">
            <div style="max-width:320px;min-width:153.35px;display:table-cell;vertical-align:top">
            <div style="height:100%;width:100%!important">
            <div style="box-sizing:border-box;height:100%;padding:0px;border-top:0px solid transparent;border-left:0px solid transparent;border-right:0px solid transparent;border-bottom:0px solid transparent">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" border="0" style="vertical-align:top;border-collapse:collapse;color:#141414;font-family:'Source Sans Pro',sans-serif">
            <tbody>
            <tr style="vertical-align:top;border-collapse:collapse">
            <td align="left" style="vertical-align:top;border-collapse:collapse;color:#141414;word-break:break-word;padding:16px 10px 10px;font-family:'Source Sans Pro',sans-serif">
            <div style="font-size:14px;line-height:130%;text-align:left;word-wrap:break-word">
            <p style="margin:0;font-size:14px;line-height:130%"><span style="color:#34495e;font-size:16px;line-height:20.8px"><strong><span style="line-height:20.8px;font-size:16px">Call<span style="line-height:20.8px;font-size:16px">&nbsp;</span>link:</span></strong></span></p>
            </div>
            </td>
            </tr>
            </tbody>
            </table>
            </div>
            </div>
            </div>
            <div style="max-width:320px;min-width:346.65px;display:table-cell;vertical-align:top">
            <div style="height:100%;width:100%!important">
            <div style="box-sizing:border-box;height:100%;padding:0px;border-top:0px solid transparent;border-left:0px solid transparent;border-right:0px solid transparent;border-bottom:0px solid transparent">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" border="0" style="vertical-align:top;border-collapse:collapse;color:#141414;font-family:'Source Sans Pro',sans-serif">
            <tbody>
            <tr style="vertical-align:top;border-collapse:collapse">
            <td align="left" style="vertical-align:top;border-collapse:collapse;color:#141414;word-break:break-word;padding:10px;font-family:'Source Sans Pro',sans-serif">
            <div align="left"><a href="` +
                callLink +
                `" style="box-sizing:border-box;display:inline-block;text-decoration:none;text-align:center;color:#ffffff;background-color:#2563EB;border-radius:4px;width:auto;max-width:100%;word-break:break-word;word-wrap:break-word;font-size:14px" target="_blank"><span style="display:block;padding:10px 40px;line-height:120%"><span style="line-height:16.8px">Join
            call</span></span> </a></div>
            </td>
            </tr>
            </tbody>
            </table>
            </div>
            </div>
            </div>
            </div>
            </div>`;
        }

        let iCalEvent = null;
        if (events && events.length > 0) {
            events = events.sort((a, b) => a.startUTC.getTime() - b.startUTC.getTime());
            const icsString = this.icsService.createEvents(events);
            iCalEvent = {
                filename: 'invite.ics',
                method: 'request',
                content: icsString,
            };

            const googleCalendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(events[0].title)}&dates=${events[0].startUTC.toISOString().replace(/-|:|\.\d+/g, '')}/${events[0].endUTC.toISOString().replace(/-|:|\.\d+/g, '')}&details=Callmentor+Meeting&location=${encodeURIComponent(callLink)}&sf=true&output=xml`;
            // const outlookCalendarLink = `https://outlook.office.com/calendar/0/deeplink/compose?path=/calendar/action/compose&ics=${encodeURIComponent(envConfigObj().general.host + '/calendar/' + events[0].id)}`;
            const outlookCalendarLink =
                envConfigObj().general.host + '/calendar/' + events[0].id;

            notificationContent =
                notificationContent +
                `
                <div style="margin:0 auto;min-width:320px;max-width:500px;word-wrap:break-word;word-break:break-word;background-color:transparent">
                <div style="border-collapse:collapse;display:table;width:100%;background-color:transparent">
                <div style="max-width:320px;min-width:153.35px;display:table-cell;vertical-align:top">
                <div style="height:100%;width:100%!important">
                <div style="box-sizing:border-box;height:100%;padding:0px;border-top:0px solid transparent;border-left:0px solid transparent;border-right:0px solid transparent;border-bottom:0px solid transparent">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" border="0" style="vertical-align:top;border-collapse:collapse;color:#141414;font-family:'Source Sans Pro',sans-serif">
                <tbody>
                <tr style="vertical-align:top;border-collapse:collapse">
                <td align="left" style="vertical-align:top;border-collapse:collapse;color:#141414;word-break:break-word;padding:16px 10px 10px;font-family:'Source Sans Pro',sans-serif">
                <div style="font-size:14px;line-height:130%;text-align:left;word-wrap:break-word">
                <p style="margin:0;font-size:14px;line-height:130%"><span style="color:#34495e;font-size:16px;line-height:20.8px"><strong><span style="line-height:20.8px;font-size:16px">Add to Calendar:</span></strong></span></p>
                </div>
                </td>
                </tr>
                </tbody>
                </table>
                </div>
                </div>
                </div>
                <div style="max-width:320px;min-width:346.65px;display:table-cell;vertical-align:top">
                <div style="height:100%;width:100%!important">
                <div style="box-sizing:border-box;height:100%;padding:0px;border-top:0px solid transparent;border-left:0px solid transparent;border-right:0px solid transparent;border-bottom:0px solid transparent">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" border="0" style="vertical-align:top;border-collapse:collapse;color:#141414;font-family:'Source Sans Pro',sans-serif">
                <tbody>
                <tr style="vertical-align:top;border-collapse:collapse">
                <td align="left" style="vertical-align:top;border-collapse:collapse;color:#141414;word-break:break-word;padding:10px;font-family:'Source Sans Pro',sans-serif">
                <div align="left"><a href="${googleCalendarLink}" style="box-sizing:border-box;display:inline-block;text-decoration:none;text-align:center;color:#ffffff;background-color:#2563EB;border-radius:4px;width:auto;max-width:100%;word-break:break-word;word-wrap:break-word;font-size:14px" target="_blank"><span style="display:block;padding:10px 40px;line-height:120%"><span style="line-height:16.8px">Google</span></span> </a></div>
                </td>
                <td align="left" style="vertical-align:top;border-collapse:collapse;color:#141414;word-break:break-word;padding:10px;font-family:'Source Sans Pro',sans-serif">
                    <div align="left"><a href="${outlookCalendarLink}" style="box-sizing:border-box;display:inline-block;text-decoration:none;text-align:center;color:#ffffff;background-color:#2563EB;border-radius:4px;width:auto;max-width:100%;word-break:break-word;word-wrap:break-word;font-size:14px" target="_blank"><span style="display:block;padding:10px 40px;line-height:120%"><span style="line-height:16.8px">Outlook/iCal</span></span> </a></div>
                    </td>
                </tr>
                </tbody>
                </table>
                </div>
                </div>
                </div>
                </div>
                </div>`;
        }

        const mailOptions = {
            to: targetUserEmail, // list of receivers
            bcc: 'info@call-mentor.com',
            from: {
                name: 'Callmentor',
                address: process.env.EMAIL_SENDER, // sender address
            },
            subject: 'Callmentor Notification', // Subject line
            template: './email_template_v2',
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
