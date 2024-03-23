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
    async generateCart(@Body() cart: number[]) {
        return await this.orderService.generateCart(cart);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/')
    async createOrder(@Body() orderRequest: any, @CurrentUser() user: CurrentUserType) {
        const { service, mentor, meetings, resumeEntityId } =
            await this.orderService.generateOrderRequest(orderRequest);
        const resume =
            resumeEntityId > 0
                ? await this.fileService.getAzureFileById(resumeEntityId)
                : null;
        const price = await this.orderService.getServicePrice(
            service,
            resume?.fileEntity
        );

        // create payment session
        const payment_items = [
            {
                product_name: `${service.serviceType.name} from ${service.mentor.user.firstName} ${service.mentor.user.lastName}`,
                amount: parseInt((price * 100).toFixed(0)),
            },
        ];
        const payment_session = await this.stripeService.createSession(payment_items);

        // create google drive folder
        const mentorName = `${service.mentor.user.firstName}_${service.mentor.user.lastName}`;
        const folderName = `${service.serviceType.name}-${mentorName}`;
        const folder = await this.googleDriveService.createFolder(folderName);
        const googleDriveFolderId = folder.data.id;

        // upload resume
        if (resumeEntityId > 0) {
            const resumeGdFile = await this.googleDriveService.uploadSingleFile(
                resume.fileEntity.name,
                resume.stream,
                resume.fileEntity.type,
                googleDriveFolderId
            );
        }

        // upload files
        for (const fileEntity of service.files) {
            const file = await this.fileService.getAzureFileReadStream(fileEntity);
            const gdFile = await this.googleDriveService.uploadSingleFile(
                fileEntity.name,
                file,
                fileEntity.type,
                googleDriveFolderId
            );
        }

        // create order
        const order = await this.orderService.createOrder(
            user,
            service,
            googleDriveFolderId,
            payment_session.id
        );

        // create meeting(s)
        for (const m of meetings) {
            const zoomMeetingInfo = this.orderService.generateZoomMeetingInfo(
                service,
                m.start
            );
            const zoomMeeting =
                await this.zoomMeetingService.createMeeting(zoomMeetingInfo);
            const meeting = await this.orderService.createMeeting(
                order,
                m.timeslot,
                zoomMeeting,
                m.start,
                m.end
            );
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
