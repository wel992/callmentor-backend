import { User } from '@/entity/user.entity';

export interface CurrentUserType extends User {
    mentorId?: number;
    menteeId?: number;
    mentorActive?: boolean;
    unReadMessages?: number;
}
