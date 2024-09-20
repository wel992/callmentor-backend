import { BadRequestException, Injectable } from '@nestjs/common';
import * as ics from 'ics';
import { EventForICS } from './dto/eventModel.dto';
import ical, { ICalAttendee } from 'ical-generator';
import { Meeting } from '@/entity/meeting.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Mentor } from '@/entity/mentor.entity';

@Injectable()
export class IcsService {
    constructor(
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>,
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>
    ) {}

    /**
     * Create an ics string containing one or multiple events.
     * @param eventsForICS
     * @returns
     */
    createEvents(eventsForICS: EventForICS[]): string {
        const filename = 'event.ics';
        const events = eventsForICS.map(event =>
            this.eventForICSToICSEvent(event)
        ) as any[];
        const { error, value } = ics.createEvents(events);
        if (error) {
            throw new BadRequestException(error);
        }
        return value;
    }

    eventForICSToICSEvent(event: EventForICS) {
        return {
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
    }

    eventForICSToICalEvent(event: EventForICS) {
        return {
            summary: event.title,
            description: event.description,
            start: event.startUTC,
            end: event.endUTC,
        };
    }

    meetingToEventForICS(
        mentorName,
        menteeName,
        mentorEmail,
        menteeEmail,
        serviceType,
        start,
        end
    ): EventForICS {
        return {
            title: 'Callmentor meeting between ' + mentorName + ' and ' + menteeName,
            description: serviceType,
            startUTC: start,
            endUTC: end,
            mentorName,
            menteeName,
            mentorEmail,
            menteeEmail,
        };
    }

    async generateCalendar(mentorId: number) {
        const mentor = await this.mentorRepo.findOne({
            where: { id: mentorId },
            relations: ['user'],
        });

        const cal = ical({
            name: `${mentor.user.firstName} ${mentor.user.lastName}'s Callmentor Calendar`,
        });

        const meetings = await this.meetingRepo.find({
            where: {
                order: {
                    mentorId: mentorId,
                    orderStatus: {
                        name: In(['Pending Approval', 'Upcoming']),
                    },
                },
            },
            relations: [
                'order',
                'order.service',
                'order.service.serviceType',
                'order.mentee',
                'order.mentee.user',
                'order.orderStatus',
            ],
        });

        const events = meetings.map(meeting =>
            this.meetingToEventForICS(
                mentor.user.firstName + ' ' + mentor.user.lastName,
                meeting.order.mentee.user.firstName +
                    ' ' +
                    meeting.order.mentee.user.lastName,
                mentor.user.email,
                meeting.order.mentee.user.email,
                meeting.order.service.serviceType.name,
                meeting.start,
                meeting.end
            )
        );

        // Dynamically generate an event with query parameters
        for (const event of events) {
            const calEvent = cal.createEvent(this.eventForICSToICalEvent(event));
            const mentorAttendee = new ICalAttendee(
                {
                    email: event.mentorEmail,
                    name: event.mentorName,
                },
                calEvent
            );
            const menteeAttendee = new ICalAttendee(
                {
                    email: event.menteeEmail,
                    name: event.menteeName,
                },
                calEvent
            );
            calEvent.attendees([mentorAttendee, menteeAttendee]);
        }
        return cal;
    }
}
