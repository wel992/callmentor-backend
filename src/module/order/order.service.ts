import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Mentor } from '@/entity/mentor.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import Timeslot from '@/entity/timeslot.entity';
import { Service } from '@/entity/service.entity';
import { CartItemDto } from './dto/cart.dto';

@Injectable()
export class OrderService {
    constructor(
        @InjectRepository(Mentor)
        private readonly mentorRepo: Repository<Mentor>,
        @InjectRepository(Service)
        private readonly serviceRepo: Repository<Service>,
        @InjectRepository(Timeslot)
        private readonly timeslotRepo: Repository<Timeslot>
    ) {}

    async generateCart(cart: CartItemDto[]) {
        const serviceIds = cart.map(c => c.serviceId);
        const timeslotIds = cart.map(c => c.timeslotId);
        const services = await this.serviceRepo.find({
            relations: {
                mentor: { user: true },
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

        const servicesDict = services.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});
        const timeslotsDict = timeslots.reduce((acc, curr) => {
            acc[curr.id] = curr;
            return acc;
        }, {});

        const returnedCart = cart.map(c => ({
            mentor: servicesDict[c.serviceId]?.mentor,
            service: servicesDict[c.serviceId],
            timeslot: timeslotsDict[c.timeslotId],
        }));

        return Object.values(
            returnedCart.reduce((acc, curr) => {
                if (!acc[curr.mentor.id]) {
                    acc[curr.mentor.id] = {
                        mentor: curr.mentor,
                        items: [],
                    };
                }
                acc[curr.mentor.id].items.push({
                    service: curr.service,
                    timeslot: curr.timeslot,
                });
                return acc;
            }, {})
        );
    }
}
