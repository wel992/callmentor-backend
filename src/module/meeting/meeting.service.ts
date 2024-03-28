import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, IsNull, Not, Repository } from 'typeorm';
import { Meeting } from '@/entity/meeting.entity';

@Injectable()
export class MeetingService {
    constructor(
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>,
    ) {}
    
    /**
     * Get all meeting records to be reminded.
     * @param currentUser 
     * @returns a list of NotificationViewModel conatining the notification content and created date
     */
    async getAllMeetingsToBeReminded():Promise<Meeting[]>{
        const queryStartTime = new Date();
        const queryEndTime = new Date();
        queryStartTime.setMinutes( queryStartTime.getMinutes() + 25);
        queryEndTime.setMinutes( queryEndTime.getMinutes() + 35);
        return await this.meetingRepo.find({
            relations:{order: {mentor: {user: true}, mentee: {user: true}}}, 
            where:{start: Between(queryStartTime, queryEndTime)}
        });
    }
}
