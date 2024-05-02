import {
    Controller,
    Post,
    Body,
    UseGuards,
    ParseIntPipe,
    Get,
    Param,
    UnauthorizedException,
    BadRequestException,
    Delete,
    Put,
    ConflictException,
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
import { GeneralEntityService } from '../generalEntity/generalEntity.service';
import { ObjectLiteral } from 'typeorm';
import { RealtimeService } from '../realtime/realtime.service';
import { NotificationService } from '../notification/notification.service';
import { SchedulerRegistry, Cron } from '@nestjs/schedule';
// import { SchedulerService } from '../scheduler/scheduler.service';

@Controller('order')
export class OrderController {
    constructor(
        private readonly orderService: OrderService,
        private readonly zoomMeetingService: ZoomMeetingService,
        private readonly googleDriveService: GoogleDriveService,
        private readonly fileService: FileService,
        private readonly stripeService: StripeService,
        private readonly generalEntityService: GeneralEntityService,
        private readonly realtimeService: RealtimeService,
        private readonly notificationService: NotificationService,
        private readonly schedulerRegistry: SchedulerRegistry,
        // private readonly schedulerService: SchedulerService
    ) {}

    @Post('/cart')
    async generateCart(@Body() body: { from: string; cart: number[] }) {
        return await this.orderService.generateCart(body);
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
        // create a trash bin folder
        const trashBinFolder = await this.googleDriveService.createFolder(
            'bin',
            folder.data.id
        );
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
            payment_session.id,
            price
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

            //NOT IN USE
            //Create a scheduled reminder to notify mentor && mentee half hour before the meeting.
            //THE NOTIFICATION CONTENT NEED TO BE UPDATED LATER!!!!
            // const halfHourBeforeMeetingReminderContent = "There is a meeting comming in 30 minutes!"
            // const halfHourReminderJob = this.schedulerService.createHalfHourNotificationJobToBoth(
            //     new Date(m.start),
            //     service.mentor.userId,
            //     service.mentor.user.email,
            //     user.id,
            //     user.email,
            //     halfHourBeforeMeetingReminderContent
            //     );
            // this.schedulerRegistry.addCronJob('MeetingReminder_' + zoomMeeting.id, halfHourReminderJob);
            // halfHourReminderJob.start();
        }

        //THE NOTIFICATION CONTENT NEED TO BE UPDATED LATER!!!!
        const createdOrderNotificationContent =
            'Aha! ' +
            user.firstName +
            ' ' +
            user.lastName +
            ' has just placed an order with you!';
        //Send notification from mentee to mentor via socket realtime messaging
        this.realtimeService.publishNotificationToUserViaSocket(
            mentor.userId,
            createdOrderNotificationContent
        );
        //Keep records of the notification to the database, then send an email to the mentor
        this.notificationService.writeNotification(
            user.id,
            mentor.user.email,
            createdOrderNotificationContent
        );

        return { payment_session_id: payment_session.id };
    }

    @UseGuards(AuthGuard('jwt'))
    @Get('/:orderId')
    async getOrderDetails(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        return await this.orderService.getOrderDetails(orderId);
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
            await this.orderService.updateOrderStatus(order, 'Pending Approval');
        }
        return { status: session.status };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('googleDriveFoldeFiles/:orderId/:subFolderId?')
    public async uploadFilesToGoogleDriveFolderWithSubFolderId(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: Array<{ id: number }>,
        @Param('subFolderId') subFolderId?: string
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        let targetFolderId = order.googleDriveFolderId;
        //Check if subFolderId is a sub folder of order's folder
        //Silently not throw error if the requested subfolder is not order folder's subfolder,
        //Use order's root folder instead.
        if (
            subFolderId &&
            this.googleDriveService.ifIsChildren(order.googleDriveFolderId, subFolderId)
        ) {
            targetFolderId = subFolderId;
        }

        for (const f of body) {
            const { fileEntity, stream } = await this.fileService.getAzureFileById(f.id);
            const gdFile = await this.googleDriveService.uploadSingleFile(
                fileEntity.name,
                stream,
                fileEntity.type,
                targetFolderId
            );
        }
        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('googleDriveFolder/:orderId/:subFolderId?')
    public async createGoogleDriveFolder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { name: string },
        @Param('subFolderId') subFolderId?: string
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        let targetFolderId = order.googleDriveFolderId;
        //Check if subFolderId is a sub folder of order's folder
        //Silently not throw error if the requested subfolder is not order folder's subfolder,
        //Use order's root folder instead.
        if (
            subFolderId &&
            this.googleDriveService.ifIsChildren(order.googleDriveFolderId, subFolderId)
        ) {
            targetFolderId = subFolderId;
        }

        //Check if folder with same name exists
        const existingFileList = await this.googleDriveService.listFiles(targetFolderId);
        let isExist = false;
        existingFileList.forEach(file => {
            if (
                file.name.toUpperCase() == body.name.toUpperCase() &&
                file.mimeType == 'application/vnd.google-apps.folder'
            ) {
                isExist = true;
                return;
            }
        });

        //Folder with the same name already exists
        if (isExist) {
            throw ConflictException;
        }

        const folder = await this.googleDriveService.createFolder(
            body.name,
            targetFolderId
        );

        // create a trash bin folder
        const trashBinFolder = await this.googleDriveService.createFolder(
            'bin',
            folder.data.id
        );

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('googleDriveFoldeFiles/:orderId')
    public async listFilesInGoogleDriveFolder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        const order = await this.generalEntityService.get(user, 'Order', orderId, true);
        return await this.googleDriveService.listFiles(order.googleDriveFolderId, false);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('googleDriveFoldeFilesInBin/:orderId')
    public async listFilesInGoogleDriveFolderInBin(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        const order = await this.generalEntityService.get(user, 'Order', orderId, true);
        return await this.googleDriveService.listFilesInBin(order.googleDriveFolderId);
    }

    /**
     * Create a Google Doc, Sheet or Slide in the given subFolder
     * @param user
     * @param orderId
     * @param body name: The name of the new file; type: 'docs', 'sheets' or 'slides'
     * @param subFolderId
     * @returns
     */
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('createGoogleDriveFile/:orderId/:subFolderId?')
    public async createGoogleDriveFile(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { name: string; type: string },
        @Param('subFolderId') subFolderId?: string
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }
        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        let targetFolderId = order.googleDriveFolderId;
        //Check if subFolderId is a sub folder of order's folder
        //Silently not throw error if the requested subfolder is not order folder's subfolder,
        //Use order's root folder instead.
        if (
            subFolderId &&
            this.googleDriveService.ifIsChildren(order.googleDriveFolderId, subFolderId)
        ) {
            targetFolderId = subFolderId;
        }

        //Check if file with same name exists
        const existingFileList = await this.googleDriveService.listFiles(targetFolderId);
        let isExist = false;
        existingFileList.forEach(file => {
            if (file.name.toUpperCase() == body.name.toUpperCase()) {
                isExist = true;
                return;
            }
        });

        //Folder with the same name already exists
        if (isExist) {
            throw BadRequestException;
        }

        const docsResult = await this.googleDriveService.createFile(
            body.name,
            body.type,
            targetFolderId
        );

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('renameGoogleDriveFile/:orderId')
    public async renameGoogleDriveFile(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { fileId: string; newName: string }
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            return BadRequestException;
        }

        const renameResult = await this.googleDriveService.renameFile(
            body.fileId,
            body.newName
        );

        return { status: 'Done' };
    }

    /**
     * Used to download a docs, sheets or slides.
     * Returns a download Url for users to get the file with corresponding file type.
     * @param user
     * @param orderId
     * @param body
     * @returns
     */
    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('downloadGoogleDriveFile/:orderId')
    public async downloadGoogleDriveFile(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { fileId: string }
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            return BadRequestException;
        }

        const downloadResult = await this.googleDriveService.downloadFile(body.fileId);
        return { downloadUrl: downloadResult };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('moveGoogleDriveFileToBin/:orderId')
    public async moveGoogleDriveFileToBin(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { fileId: string }
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            return BadRequestException;
        }

        await this.googleDriveService.moveFileToBin(body.fileId);
        //Untested
        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('restoreGoogleDriveFileFromBin/:orderId')
    public async restoreGoogleDriveFileFromBin(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { fileId: string }
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            return BadRequestException;
        }

        this.googleDriveService.restoreFileFromBin(body.fileId);
        //Untested
        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('deleteGoogleDriveFileFromBin/:orderId')
    public async deleteGoogleDriveFileFromBin(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId') orderId: number,
        @Body() body: { fileId: string }
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw UnauthorizedException;
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            return BadRequestException;
        }

        await this.googleDriveService.deleteFileFromBin(body.fileId);
        //Untested
        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Delete('/:orderId')
    public async cancelOrder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        //First check if the user is the mentee of this order
        const orderDetail = await this.orderService.getOrderDetails(orderId);
        if (!orderDetail.order || orderDetail.order.mentee.userId != user.id) {
            throw UnauthorizedException;
        }
        this.orderService.cancelOrder(orderDetail.order, orderDetail.meetings);
        //Notify the mentor about this bad news via websocket and email.
        //Need to rephrase here.
        const notificationContentToMentor =
            'One of your mentees has just cancelled an order with you.';
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentor.userId,
            notificationContentToMentor
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentor.user.email,
            notificationContentToMentor
        );

        //Added. Refund to mentee:
        await this.stripeService.menteeRefund(orderDetail.order.paymentSession);
        // Write to mentee regarding the refund.

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/approve/:orderId')
    public async approveOrder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        //First check if the user is the mentor of this order
        const orderDetail = await this.orderService.getOrderDetails(orderId);
        if (!orderDetail.order || orderDetail.order.mentor.userId != user.id) {
            throw UnauthorizedException;
        }
        this.orderService.approveOrder(orderDetail.order, orderDetail.meetings);
        //Notify the mentee about this good news via websocket and email.
        //Need to rephrase here.
        const notificationContentToMentee = 'Your mentor has just approved your order!';
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentee.user.email,
            notificationContentToMentee
        );

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/reject/:orderId')
    public async rejectOrder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        //First check if the user is the mentor of this order
        const orderDetail = await this.orderService.getOrderDetails(orderId);
        if (!orderDetail.order || orderDetail.order.mentor.userId != user.id) {
            throw UnauthorizedException;
        }
        this.orderService.rejectOrder(orderDetail.order, orderDetail.meetings);
        //Notify the mentee about this bad news via websocket and email.
        //Need to rephrase here.
        const notificationContentToMentee = 'Your mentor has just rejected your order!';
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentee.user.email,
            notificationContentToMentee
        );

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/rescheduleMeeting')
    public async rescheduleMeeting(
        @CurrentUser() user: CurrentUserType,
        @Body() meetingPayload: any
    ) {
        if (
            !meetingPayload.meetingId ||
            !meetingPayload.timeslot ||
            !meetingPayload.start
        ) {
            throw BadRequestException;
        }

        //Check if the user is the mentor or mentee of this order
        const meetingDetail = await this.orderService.getMeetingDetails(
            meetingPayload.meetingId
        );
        if (
            !meetingDetail.order ||
            (meetingDetail.order.mentor.userId != user.id &&
                meetingDetail.order.mentee.userId != user.id)
        ) {
            throw UnauthorizedException;
        }

        const meeting = await this.orderService.rescheduleMeeting(
            meetingDetail,
            meetingPayload.timeslot.id,
            meetingPayload.start
        );

        //Update ZOOM session?

        //Notify the mentee about this bad news via websocket and email.
        //Need to rephrase here.
        //Mentor reschedule the meeting
        if (meetingDetail.order.mentor.userId == user.id) {
            const notificationContentToMentee =
                'Your mentor has just reschedule a meeting with you!';
            this.realtimeService.publishNotificationToUserViaSocket(
                meetingDetail.order.mentee.userId,
                notificationContentToMentee
            );
            this.notificationService.writeNotification(
                user.id,
                meetingDetail.order.mentee.user.email,
                notificationContentToMentee
            );
        } else {
            const notificationContentToMentor =
                'Your mentee has just reschedule a meeting with you!';
            this.realtimeService.publishNotificationToUserViaSocket(
                meetingDetail.order.mentor.userId,
                notificationContentToMentor
            );
            this.notificationService.writeNotification(
                user.id,
                meetingDetail.order.mentor.user.email,
                notificationContentToMentor
            );
        }

        return meeting;
    }
}
