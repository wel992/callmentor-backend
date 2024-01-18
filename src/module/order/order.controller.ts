import {
    Controller,
    Post,
    Body,
    UseGuards,
    ParseIntPipe,
    Get,
    Param,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { BasicCartItemDto, CartItemDto } from './dto/cart.dto';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';

@Controller('order')
export class OrderController {
    constructor(
        private readonly orderService: OrderService,
        private readonly zoomMeetingService: ZoomMeetingService
    ) {}

    @Post('/cart')
    async generateCart(@Body() cart: BasicCartItemDto[]) {
        return await this.orderService.generateCart(cart);
    }

    @UseGuards(AuthGuard('jwt'))
    @Post('/')
    async createOrder(
        @Body() cart: BasicCartItemDto[],
        @CurrentUser() user: CurrentUserType
    ) {
        const retVal = [];
        const cartItems = await this.orderService.generateCart(cart);
        const order = await this.orderService.createOrder(user);
        for (const mentorCart of cartItems) {
            for (const item of mentorCart.items) {
                if (item.checked) {
                    const zoomMeetingInfo = this.orderService.generateZoomMeetingInfo(
                        mentorCart.mentor,
                        user,
                        item.service,
                        item.timeslot
                    );
                    // const zoomMeeting =
                    //     await this.zoomMeetingService.createMeeting(zoomMeetingInfo);
                    const zoomMeeting = { join_url: 'localhost:3000' };
                    console.log(zoomMeeting);
                    const meeting = await this.orderService.createMeeting(
                        order,
                        mentorCart.mentor,
                        user,
                        item.service,
                        item.timeslot,
                        item.start,
                        item.end,
                        zoomMeeting.join_url
                    );
                    retVal.push(meeting);
                }
            }
        }
        return retVal;
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/:orderId')
    async getOrderDetails(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        return await this.orderService.getOrderDetails(user, orderId);
    }
}
