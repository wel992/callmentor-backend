import { PaginateArgs } from '@/base/dto/pagination.dto';
import { Meeting } from '@/entity/meeting.entity';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsInt, IsPositive } from 'class-validator';

export class MeetingCURDByRoleArgDTO extends PaginateArgs {
    @IsArray()
    @IsInt({ each: true })
    @IsPositive({ each: true })
    @Transform(({ value }: { value: string }) => value.toString().split(',').map(Number))
    id: number[];
}

export enum MeetingStatus {
    Cancelled = 'Cancelled',
    Completed = 'Completed',
    Upcoming = 'Upcoming',
}

export class MeetingWithMentorInfoRetDTO {
    static convertMeetingEntityToReturnDTO(
        meeting: Meeting
    ): MeetingWithMentorInfoRetDTO {
        const {
            mentorId,
            id,
            mentor,
            service,
            timeslot,
            meetingStatus,
            meetingUrl,
            orderId,
            preMeetingComment,
        } = meeting;

        const { company, user, location } = mentor ?? {};
        const { serviceType, duration, id: serviceID, description } = service ?? {};
        const { start, end } = timeslot;
        const { name: meetingStatusName } = meetingStatus;

        return {
            mentorID: mentorId,
            avatarSrc: user?.avatar?.location ?? '',
            avatarAlt: `${user?.firstName} ${user?.lastName}`,
            company: company?.name ?? '',
            entryDate: mentor?.entryDate?.getTime() ?? Date.now(),
            industry: mentor?.field?.name ?? '',
            jobTitle: mentor?.jobTitle?.name ?? '',
            firstName: user?.firstName ?? '',
            lastName: user?.lastName ?? '',
            linkedinUrl: mentor?.linkedinUrl ?? '',
            location: location.city ?? '',
            meetingID: id,
            meetingStartDate: start.getTime(),
            meetingEndDate: end.getTime(),
            meetingStatus: (meetingStatusName ?? '') as MeetingStatus,
            meetingUrl: meetingUrl ?? '',
            orderID: orderId,
            prepareMeetingComment: preMeetingComment ?? '',
            serviceDuration: duration,
            serviceID,
            serviceIntroduction: description ?? '',
            serviceType: serviceType?.name ?? '',
        };
    }

    mentorID: number;
    avatarAlt: string;
    avatarSrc: string;
    company: string;
    entryDate: number;
    firstName: string;
    industry: string;
    jobTitle: string;
    lastName: string;
    linkedinUrl: string;
    location: string;
    meetingID: number;
    meetingEndDate: number;
    meetingStartDate: number;
    meetingStatus: MeetingStatus;
    meetingUrl: string;
    orderID: number;
    prepareMeetingComment: string;
    serviceDuration: number;
    serviceID: number;
    serviceIntroduction: string;
    serviceType: string;
}

export class MeetingWithMenteeInfoRetDTO {
    static convertMeetingEntityToReturnDTO(
        meeting: Meeting
    ): MeetingWithMenteeInfoRetDTO {
        const {
            menteeId,
            id,
            mentee,
            service,
            timeslot,
            meetingStatus,
            meetingUrl,
            orderId,
            preMeetingComment,
        } = meeting;

        /* , field */
        const { user, school, degree } = mentee;
        const { serviceType, duration, id: serviceID, description } = service ?? {};
        const { start, end } = timeslot;
        const { name: meetingStatusName } = meetingStatus;

        return {
            menteeID: menteeId,
            avatarSrc: user?.avatar?.location ?? '',
            avatarAlt: `${user?.firstName} ${user?.lastName}`,
            degree: degree?.name ?? '',
            industry: mentee?.field?.name ?? '',
            firstName: user?.firstName ?? '',
            lastName: user?.lastName ?? '',
            linkedinUrl: mentee?.linkedinUrl ?? '',
            meetingID: id,
            meetingStartDate: start.getTime(),
            meetingEndDate: end.getTime(),
            meetingStatus: (meetingStatusName ?? '') as MeetingStatus,
            meetingUrl: meetingUrl ?? '',
            orderID: orderId,
            prepareMeetingComment: preMeetingComment ?? '',
            school: school?.name ?? '',
            serviceDuration: duration,
            serviceID,
            serviceIntroduction: description ?? '',
            serviceType: serviceType?.name ?? '',
        };
    }

    avatarAlt: string;
    avatarSrc: string;
    degree: string;
    firstName: string;
    industry: string;
    lastName: string;
    linkedinUrl: string;
    meetingEndDate: number;
    meetingID: number;
    meetingStartDate: number;
    meetingStatus: MeetingStatus;
    meetingUrl: string;
    menteeID: number;
    orderID: number;
    prepareMeetingComment: string;
    school: string;
    serviceDuration: number;
    serviceID: number;
    serviceIntroduction: string;
    serviceType: string;
}
