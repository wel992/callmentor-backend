import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { UserController } from '../user/user.controller';

@Module({
    controllers: [OrderController],
    providers: [OrderService],
})
export class OrderModule {}
