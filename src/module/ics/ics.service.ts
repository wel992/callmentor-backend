import { BadRequestException, Injectable } from '@nestjs/common';
import * as ics from 'ics';
import { EventForICS } from './dto/eventModel.dto';

@Injectable()
export class IcsService {
    constructor() {}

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
                        rsvp: true,
                        partstat: 'NEEDS-ACTION',
                        role: 'REQ-PARTICIPANT',
                    },
                    {
                        name: event.mentorName,
                        email: event.mentorEmail,
                        rsvp: true,
                        partstat: 'NEEDS-ACTION',
                        role: 'REQ-PARTICIPANT',
                    },
                ],
                status: 'CONFIRMED',
                method: 'REQUEST',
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
}
