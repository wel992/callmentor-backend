import { User } from '@/entity/user.entity';

export interface CurrentUserType extends User {
    mentorId?: number;
    menteeId?: number;
    externalLogin?: string;
    mentorActive?: boolean;
    unReadMessages?: number;
}
