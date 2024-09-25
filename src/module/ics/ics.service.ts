import { BadRequestException, Injectable } from '@nestjs/common';
import * as ics from 'ics';
import { EventForICS } from './dto/eventModel.dto';
import { Meeting } from '@/entity/meeting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class IcsService {
    constructor(
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>
    ) {}

    /**
     * Create an ics string containing one or multiple events.
     * @param eventsForICS
     * @returns
     */
    createEvents(eventsForICS: EventForICS[]): string {
        const filename = 'event.ics';
        const events = [];
        eventsForICS.forEach(event => {
            const newEvent = {
                title: event.title,
                description: event.description,
                attendees: [
                    {
                        name: event.menteeName,
                        email: event.menteeEmail,
                        partstat: 'NEEDS-ACTION',
                        role: 'REQ-PARTICIPANT',
                    },
                    {
                        name: event.mentorName,
                        email: event.mentorEmail,
                        partstat: 'NEEDS-ACTION',
                        role: 'REQ-PARTICIPANT',
                    },
                ],
                status: 'CONFIRMED',
                method: 'PUBLISH',
                busyStatus: 'BUSY',
                startInputType: 'utc',
                endInputType: 'utc',
                productId: '-//Callmentor//Callmentor Meeting//EN',
                start: [
                    event.startUTC.getUTCFullYear(),
                    event.startUTC.getUTCMonth() + 1,
                    event.startUTC.getUTCDate(),
                    event.startUTC.getUTCHours(),
                    event.startUTC.getUTCMinutes(),
                ],
                end: [
                    event.endUTC.getUTCFullYear(),
                    event.endUTC.getUTCMonth() + 1,
                    event.endUTC.getUTCDate(),
                    event.endUTC.getUTCHours(),
                    event.endUTC.getUTCMinutes(),
                ],
            };
            events.push(newEvent);
        });
        const { error, value } = ics.createEvents(events);
        if (error) {
            throw new BadRequestException(error);
        }
        return value;
    }

    async createIcsStringWithMeetingId(meetingId: number) {
        const meeting = await this.meetingRepo.findOneOrFail({
            where: { id: meetingId },
            relations: [
                'order',
                'order.service',
                'order.service.serviceType',
                'order.mentee',
                'order.mentee.user',
                'order.mentor',
                'order.mentor.user',
                'order.orderStatus',
            ],
        });
        const eventForICS: EventForICS = {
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
            description: meeting.order.service.serviceType.name,
            menteeName:
                meeting.order.mentee.user.firstName +
                ' ' +
                meeting.order.mentee.user.lastName,
            menteeEmail: meeting.order.mentee.user.email,
            mentorName:
                meeting.order.mentor.user.firstName +
                ' ' +
                meeting.order.mentor.user.lastName,
            mentorEmail: meeting.order.mentor.user.email,
            startUTC: meeting.start,
            endUTC: meeting.end,
        };
        return this.createEvents([eventForICS]);
    }
}
