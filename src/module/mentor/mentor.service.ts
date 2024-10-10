import { envConfigObj } from '@/config';
import { Mentor } from '@/entity/mentor.entity';
import { MentorReview } from '@/entity/mentorReview.entity';
import { MentorStatus } from '@/entity/mentorStatus.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class MentorService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(MentorReview)
        private readonly mentorReviewRepo: Repository<MentorReview>,
        @InjectRepository(MentorStatus)
        private readonly mentorStatusRepo: Repository<MentorStatus>,
        @Inject(MailerService)
        private readonly mailerService: MailerService
    ) {}

    async getMentorProfile(mentorId: number) {
        return await this.mentorRepo.findOneOrFail({
            where: { id: mentorId },
            relations: ['user'],
        });
    }

    async updateMentorStatus(mentorId: number, statusName: string) {
        const mentor = await this.mentorRepo.findOneOrFail({
            where: { id: mentorId },
            relations: ['user'],
        });
        const status = await this.mentorStatusRepo.findOne({
            where: {
                name: statusName,
            },
        });
        const retVal = await this.mentorRepo.save({
            id: mentorId,
            mentorStatus: status,
        });

        switch (statusName) {
            case 'Reviewing':
                // send email to callmentor
                const mentorReview = await this.mentorReviewRepo.findOneOrFail({
                    where: { mentorId: mentorId },
                });
                const callmentorReviewReceivers = ['info@call-mentor.com'];
                const content = `
                A new mentor has been registered and is waiting for review. Please check <a href="${envConfigObj().general.frontendHost}/#/admin/MentorReview/${mentorReview.id}"> here</a>.
            `;
                const mailOptions = {
                    to: callmentorReviewReceivers, // list of receivers
                    from: {
                        name: 'Callmentor',
                        address: process.env.EMAIL_SENDER, // sender address
                    },
                    subject: 'Callmentor: New Mentor', // Subject line
                    template: './email_template_v2',
                    context: {
                        content: content,
                    },
                };
                this.mailerService.sendMail(mailOptions);
                break;
            case 'Training':
                // send email to mentor
                this.mailerService.sendMail({
                    to: mentor.user.email,
                    bcc: 'info@call-mentor.com',
                    from: {
                        name: 'Callmentor',
                        address: process.env.EMAIL_SENDER, // sender address
                    },
                    subject: 'Callmentor: Mentor Review Completed', // Subject line
                    template: './email_template_v2',
                    context: {
                        content: `Congratulations! We have reviewed and approved your profile, and you can now proceed to complete the Mentor <a href="${envConfigObj().general.frontendHost}/#/mentor/review">signup</a>!`,
                    },
                });
                break;
            case 'Profiling':
                // send email to mentor
                this.mailerService.sendMail({
                    to: mentor.user.email,
                    bcc: 'info@call-mentor.com',
                    from: {
                        name: 'Callmentor',
                        address: process.env.EMAIL_SENDER, // sender address
                    },
                    subject: 'Callmentor: Mentor Review Completed', // Subject line
                    template: './email_template_v2',
                    context: {
                        content: `
                        Thank you for your submission. Unfortunately, we are unable to move forward with your profile at this time. We encourage you to <a href="${envConfigObj().general.frontendHost}/#/mentor/review">update your information</a> and submit it again in the future.`,
                    },
                });
                break;
            default:
                break;
        }

        return retVal;
    }
}
