export interface CartItemDto {
    mentorId: number;
    items: { serviceId: number; timeslotId: number; checked: boolean }[];
}
