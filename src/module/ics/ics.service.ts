import { BadRequestException, Injectable } from "@nestjs/common";
import * as ics from 'ics'
import { EventForICS } from "./dto/eventModel.dto";

@Injectable()
export class IcsService {
    constructor(
    ) {}

    /**
     * Create an ics file containing one or multiple events.
     * @param title 
     * @param description 
     * @param startUTC 
     * @param durationMinutes 
     * @param numOfEvents 
     * @returns 
     */
    createEvents(eventsForICS: EventForICS[]):string{
        const filename = 'event.ics'
        var events = [];
        eventsForICS.forEach(event => {
            var newEvent = {
                title: event.title,
                description: event.description,
                attendees: [
                    { name: 'Shang Li', email: 'shangli.good@outlook.com', rsvp: true, partstat: 'ACCEPTED', role: 'REQ-PARTICIPANT' },
                    { name: 'Shang Li 2', email: 'lishang.good@outlook.com', rsvp: true, partstat: 'ACCEPTED', role: 'REQ-PARTICIPANT' },
                  ],
                status: 'CONFIRMED',
                method: 'REQUEST',
                busyStatus: 'BUSY',
                startInputType: 'utc',
                endInputType: 'utc',
                start: [event.startUTC.getUTCFullYear(), event.startUTC.getUTCMonth(), event.startUTC.getUTCDate(), event.startUTC.getUTCHours(), event.startUTC.getUTCMinutes()],
                end: [event.endUTC.getUTCFullYear(), event.endUTC.getUTCMonth(), event.endUTC.getUTCDate(), event.endUTC.getUTCHours(), event.endUTC.getUTCMinutes()],
            }
            events.push(newEvent);
        });
        const {error, value} = ics.createEvents(events);
        if (error){
            throw new BadRequestException(error);
        }
        return value
    } 
}