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
        const retVal = [];
        const cartItems = await this.orderService.generateCart(cart);
        const order = await this.orderService.createOrder(user);
        for (const mentorCart of cartItems) {
            for (const item of mentorCart.items) {
                if (item.checked) {
                    const mentorName = `${mentorCart.mentor.user.firstName}_${mentorCart.mentor.user.lastName}`;
                    const name = `${
                        item.service.serviceType.name
                    }-${mentorName}-${item.timeslot.start.toISOString()}`;
                    const folder = await this.googleDriveService.createFolder(name);
                    const googleDriveFolderId = folder.data.id;
                    await this.googleDriveService.addPermission(
                        googleDriveFolderId,
                        'commenter',
                        user.email
                    );
                    await this.googleDriveService.addPermission(
                        googleDriveFolderId,
                        'commenter',
                        mentorCart.mentor.user.email
                    );
                    for (const fileEntity of item.service.files) {
                        const file =
                            await this.fileService.getAzureFileReadStream(fileEntity);
                        const gdFile = await this.googleDriveService.uploadSingleFile(
                            fileEntity.name,
                            file,
                            fileEntity.type,
                            googleDriveFolderId
                        );
                        await this.googleDriveService.addPermission(
                            gdFile.data.id,
                            'writer',
                            mentorCart.mentor.user.email
                        );
                    }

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

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/payment/:orderId')
    async createPayment(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        const orderInfo = await this.orderService.getOrderDetails(user, orderId);
        const items = orderInfo.meetings.map(m => ({
            product_name: `${m.service.serviceType.name} from ${m.mentor.user.firstName} ${m.mentor.user.lastName}`,
            amount: m.service.price * 100,
        }));
        return await this.stripeService.createSession(items);
    }
}
