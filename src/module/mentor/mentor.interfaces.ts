export const mentorCRUD = 'mentorCRUD';
export interface IMentorCRUD {
    getMentorBriefInfo(mentorIDs: string[]): {
        ccc: string;
    };
    getMentorDetailInfo(mentorID: string): {
        bbb: string;
    };
}

export interface mentorService extends IMentorCRUD {}
