import { Mentor } from '@/entity/mentor.entity';
import { Service } from '@/entity/service.entity';

export interface CartItemDto {
    mentor: Mentor;
    services: Service[];
}
