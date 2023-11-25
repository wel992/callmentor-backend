export const mentorCRUD = 'mentor-CRUD';
export interface IMentorCRUD {
    getMentorBriefInfo(mentorIDs: number[]): {
        ccc: string;
    };
    getMentorDetailInfo(mentorID: number): {
        bbb: string;
    };
}
