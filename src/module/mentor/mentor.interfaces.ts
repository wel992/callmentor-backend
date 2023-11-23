export interface mentorCRUD {
    getMentorBriefInfo: (mentorIDs: (string | number)[]) => {
        ccc: string;
    };
    getMentorDetailInfo: (mentorID: string | number) => {
        bbb: string;
    };
}
