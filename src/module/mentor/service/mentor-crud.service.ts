import { Injectable } from '@nestjs/common';
import { IMentorCRUD } from '../mentor.interfaces';

@Injectable()
export class mentorCRUDService implements IMentorCRUD {
    getMentorBriefInfo(mentorIDs: number[]) {
        return { ccc: 'lslaala' };
    }
    getMentorDetailInfo(mentorID: number) {
        return { bbb: 'lalalal' };
    }
}
