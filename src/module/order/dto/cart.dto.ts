import { File } from '@/entity/file.entity';
import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';
import Timeslot from '@/entity/timeslot.entity';

export interface CartItemDto {
    mentor: Mentor;
    services: Service[];
}

export interface OrderRequest {
    serviceId: number;
    comment: string;
    checkoutResult: CheckoutResultItem[];
}

export interface CheckoutResultItem {
    step: number;
    type: string;
    name: string;
    data: any;
}
