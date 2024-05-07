import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, IsNull, LessThan, Not, Repository } from 'typeorm';
import { Meeting } from '@/entity/meeting.entity';
import { start } from 'repl';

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
    // async getAllMeetingsToBeReminded():Promise<Meeting[]>{
    //     const queryStartTime = new Date();
    //     const queryEndTime = new Date();
    //     queryStartTime.setMinutes( queryStartTime.getMinutes() + 25);
    //     queryEndTime.setMinutes( queryEndTime.getMinutes() + 35);
    //     return await this.meetingRepo.find({
    //         relations:{order: {mentor: {user: true}, mentee: {user: true}}}, 
    //         where:{start: Between(queryStartTime, queryEndTime)}
    //     });
    // }

    // async getAllMeetingsRescheduledRequestsToBeRejected():Promise<Meeting[]>{
    //     const nowTime = new Date();
    //     const queryStartTime = new Date();
    //     queryStartTime.setHours( queryStartTime.getHours() + 12);
    //     return await this.meetingRepo.find({
    //         relations:{order: {mentor: {user: true}, mentee: {user: true}}, meetingStatus: true}, 
    //         where:[{start: Between(nowTime, queryStartTime)}, {rescheduledStart: Between(nowTime, queryStartTime)}]
    //     });
    // }
}
