import { Injectable } from '@nestjs/common';
import { IMentorCRUD } from './mentor.interfaces';

@Injectable()
export class mentorCRUDService implements IMentorCRUD {
    getMentorBriefInfo(mentorIDs: string[]) {
        return { ccc: 'lslaala' };
    }
    getMentorDetailInfo(mentorID: string) {
        return { bbb: 'lalalal' };
    }
}
