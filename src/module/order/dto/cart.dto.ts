import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';

export interface CartItemDto {
    mentor: Mentor;
    items: {
        service: Service;
        timeslot: Timeslot;
        checked: boolean;
        start: Date;
        end: Date;
    }[];
}

export interface BasicCartItemDto {
    mentorId: number;
    items: {
        serviceId: number;
        timeslotId: number;
        checked: boolean;
        start: string;
    }[];
}
