import { CURDArgDTO, MentorRetDTO } from './dto/mentor-crud.dto';
import { PaginatedFormat } from '../../base/dto/pagination.dto';

export const mentorCRUD = 'mentor-CRUD';
export interface IMentorCRUD {
    getMentorBriefInfo(curdArg: CURDArgDTO): Promise<PaginatedFormat<MentorRetDTO[]>>;
    getMentorDetailInfo(mentorID: number): Promise<{
        bbb: string;
    }>;
}

export interface FilterData {
    id: number;
    prompt: string;
}
