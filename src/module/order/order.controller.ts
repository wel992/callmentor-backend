import {
    Controller,
    Post,
    Body,
    UseGuards,
    ParseIntPipe,
    Get,
    Param,
    UnauthorizedException,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { BasicCartItemDto } from './dto/cart.dto';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { ZoomMeetingService } from '../zoom/zoomMeeting.service';
import { GoogleDriveService } from '../google/googleDrive.service';
import { FileService } from '../file/file.service';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { StripeService } from '../stripe/stripe.service';

@Controller('order')
export class OrderController {
    constructor(
        private readonly orderService: OrderService,
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly googleDriveService: GoogleDriveService,
        private readonly fileService: FileService,
        private readonly stripeService: StripeService
    ) {}

    @Post('/cart')
    async generateCart(@Body() cart: BasicCartItemDto[]) {
        return await this.orderService.generateCart(cart);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/')
    async createOrder(
        @Body() cart: BasicCartItemDto[],
        @CurrentUser() user: CurrentUserType
    ) {
        const cartItems = await this.orderService.generateCart(cart);

        // create payment session
        const payment_items = cartItems.reduce((acc, mentorCart) => {
            acc.push(
                ...mentorCart.items.map(item => ({
                    product_name: `${item.service.serviceType.name} from ${mentorCart.mentor.user.firstName} ${mentorCart.mentor.user.lastName}`,
                    amount: item.service.price * 100,
                }))
            );
            return acc;
        }, []);
        const payment_session = await this.stripeService.createSession(payment_items);

        // create order
        const order = await this.orderService.createOrder(user, payment_session.id);

        // create meeting
        for (const mentorCart of cartItems) {
            for (const item of mentorCart.items) {
                if (item.checked) {
                    // create google drive folder
                    const mentorName = `${mentorCart.mentor.user.firstName}_${mentorCart.mentor.user.lastName}`;
                    const name = `${
                        item.service.serviceType.name
                    }-${mentorName}-${item.timeslot.start.toISOString()}`;
                    const folder = await this.googleDriveService.createFolder(name);
                    const googleDriveFolderId = folder.data.id;

                    // set up google drive folder permission
                    // await this.googleDriveService.addPermission(
                    //     googleDriveFolderId,
                    //     'commenter',
                    //     user.email
                    // );
                    // await this.googleDriveService.addPermission(
                    //     googleDriveFolderId,
                    //     'commenter',
                    //     mentorCart.mentor.user.email
                    // );

                    // upload files
                    // for (const fileEntity of item.service.files) {
                    //     const file =
                    //         await this.fileService.getAzureFileReadStream(fileEntity);
                    //     const gdFile = await this.googleDriveService.uploadSingleFile(
                    //         fileEntity.name,
                    //         file,
                    //         fileEntity.type,
                    //         googleDriveFolderId
                    //     );
                    //     await this.googleDriveService.addPermission(
                    //         gdFile.data.id,
                    //         'writer',
                    //         mentorCart.mentor.user.email
                    //     );
                    // }

                    const zoomMeetingInfo = this.orderService.generateZoomMeetingInfo(
                        mentorCart.mentor,
                        user,
                        item.service,
                        item.timeslot
                    );
                    const zoomMeeting =
                        await this.zoomMeetingService.createMeeting(zoomMeetingInfo);

                    const meeting = await this.orderService.createMeeting(
                        order,
                        mentorCart.mentor,
                        user,
                        item.service,
                        item.timeslot,
                        zoomMeeting,
                        item.start,
                        item.end,
                        googleDriveFolderId
                    );
                }
            }
        }
        return { payment_session_id: payment_session.id };
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/:orderId')
    async getOrderDetails(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        return await this.orderService.getOrderDetails(user, orderId);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/paymentSessionSecret/:paymentSessionId')
    async getPaymentSessionSecret(
        @CurrentUser() user: CurrentUserType,
        @Param('paymentSessionId') paymentSessionId: string
    ) {
        const order = await this.orderService.getOrderByPaymentSessionId(
            user,
            paymentSessionId
        );
        const session = await this.stripeService.getSession(paymentSessionId);
        return { clientSecret: session.client_secret };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/paymentSessionStatus/:paymentSessionId')
    async getPaymentSessionStatus(
        @CurrentUser() user: CurrentUserType,
        @Param('paymentSessionId') paymentSessionId: string
    ) {
        const session = await this.stripeService.getSession(paymentSessionId);
        const order = await this.orderService.getOrderByPaymentSessionId(
            user,
            paymentSessionId
        );

        if (order.orderStatus?.name === 'Unpaid' && session.status === 'complete') {
            await this.orderService.updateOrderStatusPaid(order);
        }
        return { status: session.status };
    }
}
