export const mentorCRUD = 'mentor-CRUD';
export interface IMentorCRUD {
    getMentorBriefInfo(mentorIDs: number[]): Promise<{
        ccc: string;
    }>;
    getMentorDetailInfo(mentorID: number): Promise<{
        bbb: string;
    }>;
}

export interface FilterData {
    id: number;
    prompt: string;
}
