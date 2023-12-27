import { Injectable } from '@nestjs/common';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { CartItemDto } from './dto/cart.dto';
import { CurrentUserType } from '@/decorators/currentUserType';
import { Order } from '@/entity/order.entity';
import { Meeting } from '@/entity/meeting.entity';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>,
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
        @InjectRepository(Meeting)
        private readonly meetingRepo: Repository<Meeting>
    ) {}

    async generateCart(cart: CartItemDto[]) {
        const mentorIds = cart.map(c => c.mentorId);
        const serviceIds = cart.reduce((acc, curr) => {
            acc.push(...curr.items.map(i => i.serviceId));
            return acc;
        }, []);
        const timeslotIds = cart.reduce((acc, curr) => {
            acc.push(...curr.items.map(i => i.timeslotId));
            return acc;
        }, []);

        const mentors = await this.mentorRepo.find({
            relations: {
                user: true,
                jobTitle: true,
                company: true,
                location: true,
            },
            where: {
                id: In(mentorIds),
            },
        });
        const services = await this.serviceRepo.find({
            relations: {
                serviceType: true,
            },
            where: {
                id: In(serviceIds),
            },
        });
        const timeslots = await this.timeslotRepo.find({
            where: {
                id: In(timeslotIds),
            },
        });

        const mentorsDict = mentors.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});
        const servicesDict = services.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});
        const timeslotsDict = timeslots.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});

        return cart.map(c => {
            const retVal = {};
            retVal['mentor'] = mentorsDict[c.mentorId];
            retVal['items'] = c.items.map(i => ({
                service: servicesDict[i.serviceId],
                timeslot: timeslotsDict[i.timeslotId],
                checked: i.checked,
            }));
            return retVal;
        });
    }

    async createOrder(cart: CartItemDto[], currentUser: CurrentUserType) {
        let order = new Order();
        order.userId = currentUser.id;
        order = await this.orderRepo.save(order);
        for (const mentorCart of cart) {
            for (const item of mentorCart.items) {
                let meeting = new Meeting();
                meeting.orderId = order.id;
                meeting.mentorId = mentorCart.mentorId;
                meeting.menteeId = currentUser.menteeId;
                meeting.serviceId = item.serviceId;
                meeting.timeslotId = item.timeslotId;
                meeting.meetingUrl = '';
                meeting.meetingStatusId = 1;
                meeting = await this.meetingRepo.save(meeting);
            }
        }
    }
}
