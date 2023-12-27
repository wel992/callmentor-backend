import { Controller, Post, Body } from '@nestjs/common';
import { OrderService } from './order.service';
import { CartItemDto } from './dto/cart.dto';

@Controller('order')
export class OrderController {
    constructor(private readonly orderService: OrderService) {}

    @Post('/cart')
    async generateCart(@Body() cart: CartItemDto[]) {
        return await this.orderService.generateCart(cart);
    }

    @Post('/')
    async createOrder(@Body() cart: CartItemDto[]) {
        return await this.orderService.generateCart(cart);
    }
}
