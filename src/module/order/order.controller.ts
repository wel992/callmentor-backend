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
    ForbiddenException,
    InternalServerErrorException,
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
import { RealtimeService } from '../realtime/realtime.service';
import { NotificationService } from '../notification/notification.service';
import { GoogleWPSService } from '../google/googleWPS.service';
import { EventForICS } from '../ics/dto/eventModel.dto';
import { IcsService } from '../ics/ics.service';
import { envConfigObj } from '@/config';
import { ReportDto } from './dto/report.dto';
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
        private readonly googleWPSService: GoogleWPSService,
        private readonly icsService: IcsService
        //
    ) {}

    @Post('/cart')
    async generateCart(@Body() body: { from: string; cart: number[] }) {
        return await this.orderService.generateCart(body);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/')
    async createOrder(@Body() orderRequest: any, @CurrentUser() user: CurrentUserType) {
        try {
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
            const stripeFee = this.orderService.getStripeFee(price);

            // create payment session
            const payment_items = [
                {
                    product_name: `${service.serviceType.name} from ${service.mentor.user.firstName} ${service.mentor.user.lastName}`,
                    amount: parseInt((price * 100).toFixed(0)),
                },
                {
                    product_name: 'Stripe Fee',
                    amount: parseInt((stripeFee * 100).toFixed(0)),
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
                price,
                orderRequest.comment
            );

            //Create the google doc containing mentee's comments
            await this.googleWPSService.createCommentDoc(
                googleDriveFolderId,
                orderRequest.comment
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
                    mentor.id,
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

            return {
                payment_session_id: payment_session.id,
                createdAt: order.createdAt,
            };
        } catch (error) {
            console.error(error);
            throw new InternalServerErrorException(error.message);
        }
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/:orderId')
    async getOrderDetails(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw new ForbiddenException('The order does not belong to the user');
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

        if (
            order.orderStatus?.name === 'Unpaid' &&
            (order.totalPrice === 0 || session.status === 'complete')
        ) {
            await this.orderService.updateOrderStatus(order, 'Pending Approval');
            const serviceType = order.service.serviceType.name;
            //Generate Meeting Event ics file
            const events: EventForICS[] = [];
            const meetings = order.meeting;
            meetings.forEach(meeting => {
                const event: EventForICS = {
                    title:
                        'Callmentor meeting between ' +
                        order.mentor.user.firstName +
                        ' ' +
                        order.mentor.user.lastName +
                        ' and ' +
                        order.mentee.user.firstName +
                        ' ' +
                        order.mentee.user.lastName,
                    description: serviceType,
                    startUTC: meeting.start,
                    endUTC: meeting.end,
                    mentorName:
                        order.mentor.user.firstName + ' ' + order.mentor.user.lastName,
                    menteeName:
                        order.mentee.user.firstName + ' ' + order.mentee.user.lastName,
                    mentorEmail: order.mentor.user.email,
                    menteeEmail: order.mentee.user.email,
                };
                events.push(event);
            });
            const icsString = this.icsService.createEvents(events);
            //Send notification to mentor
            const link = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${order.id}`;
            let createdOrderNotificationContent = `<p>${user.firstName} ${user.lastName} has just placed an order with you! Please go to <a href="${link}" target="_blank">order</a> and confirm the order.</p><p style="white-space: pre-line">Comment from ${order.mentee.user.firstName}: <br> ${order.comment}</p>`;
            //Ignore the comment if there is no comment left by the mentee.
            if (!order.comment || order.comment == '') {
                createdOrderNotificationContent = `<p>${user.firstName} ${user.lastName} has just placed an order with you! Please go to <a href="${link}" target="_blank">order</a> and confirm the order.</p>`;
            }
            //Send notification from mentee to mentor via socket realtime messaging
            this.realtimeService.publishNotificationToUserViaSocket(
                order.mentor.userId,
                createdOrderNotificationContent
            );
            //Keep records of the notification to the database, then send an email to the mentor
            this.notificationService.writeNotification(
                user.id,
                order.mentor.user.email,
                createdOrderNotificationContent,
                icsString
            );
        }
        return { status: order.totalPrice === 0 ? 'complete' : session.status };
    }

    // @Post('test')
    // public async test(){
    //     var events:EventForICS[] = [];
    //     var event:EventForICS = {
    //         title: "Callmentor meeting between Adam Johnson and Peter Li" ,
    //         description: "Resume Review",
    //         startUTC: new Date(2024, 6, 1, 13, 30),
    //         endUTC: new Date(2024, 6, 1, 14, 30),
    //         mentorName: "shang li",
    //         menteeName: "shang li 2",
    //         mentorEmail: "lishang.good@outlook.com",
    //         menteeEmail: "shangli.good@outlook.com",
    //     }
    //     events.push(event);
    //     const icsString = this.icsService.createEvents(events);
    //     this.notificationService.writeNotification(
    //         1,
    //         "lishang.good@outlook.com",
    //         "BODY",
    //         icsString
    //     );
    // }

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
            throw new ForbiddenException('The order does not belong to the user.');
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
            throw new ForbiddenException('The order does not belong to the user.');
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
            throw new BadRequestException('Folder with the same name already exists');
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
            throw new ForbiddenException('The order does not belong to the user.');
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
            throw new ForbiddenException('The order does not belong to the user.');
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
            throw new ForbiddenException('The order does not belong to the user.');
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
            throw new BadRequestException('The folder with the same name already exists');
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
            throw new ForbiddenException('The order does not belong to the user.');
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            throw new ForbiddenException("You don't have access to this file.");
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
            throw new ForbiddenException('The order does not belong to the user.');
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            throw new ForbiddenException("You don't have access to this file.");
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
            throw new ForbiddenException('The order does not belong to the user.');
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            throw new ForbiddenException("You don't have access to this file.");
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
            throw new ForbiddenException('The order does not belong to the user.');
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            throw new ForbiddenException("You don't have access to this file.");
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
            throw new ForbiddenException('The order does not belong to the user.');
        }

        const order = await this.generalEntityService.get(user, 'Order', orderId, true);

        const orderRootFolderId = order.googleDriveFolderId;

        //Check if this file is at the subfolder of the orderRootFolder
        if (
            !this.googleDriveService.ifIsChildren(order.googleDriveFolderId, body.fileId)
        ) {
            throw new ForbiddenException("You don't have access to this file.");
        }

        await this.googleDriveService.deleteFileFromBin(body.fileId);

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Delete('/:orderId')
    public async cancelOrder(
        @CurrentUser() user: CurrentUserType,
        @Param('orderId', ParseIntPipe) orderId: number
    ) {
        const orderDetail = await this.orderService.getOrderDetails(orderId);
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(orderId, user.id)) {
            throw new ForbiddenException('The order does not belong to the user.');
        }

        //Check if the first meeting is 12 hours ahead:
        const now = new Date();
        now.setHours(now.getHours() + 12);
        const startTimeOfFirstMeeting =
            this.orderService.getFirstMeetingStartTimeFromOrder(orderDetail.order);

        //Checkout whether the mentor or mentee cancel the order.
        let isMentor = true;
        if (orderDetail.order.mentee.userId == user.id) {
            isMentor = false;
        }

        let refundRatio = 1;
        let mentorTransferRatio = 0;

        const statusCannotCancel = [
            'Unpaid',
            'Ended',
            'Cancelled',
            'Rejected',
            'Completed',
        ];
        if (statusCannotCancel.includes(orderDetail.order.orderStatus.name)) {
            throw new BadRequestException(
                'You can only cancel an order when it is pending approval or upcoming.'
            );
        }

        if (orderDetail.order.orderStatus.name == 'Pending Approval') {
            //FullRefund
            refundRatio = 1;
        }

        if (orderDetail.order.orderStatus.name == 'Upcoming') {
            if (now.getTime() < startTimeOfFirstMeeting.getTime()) {
                //FullRefund
                refundRatio = 1;
            } else {
                const currentTime = new Date();
                //First meeting has started
                if (currentTime.getTime() > startTimeOfFirstMeeting.getTime()) {
                    throw new BadRequestException(
                        'The meeting of this order has started. You cannot cancel this order.'
                    );
                } else {
                    if (isMentor) {
                        //Mentor can canel order within 12 hours.
                        //Mentor cannot cancel order within 12 hours
                        // throw new BadRequestException(
                        //     'A mentor cannot cancel an order when the first meeting starts within 12 hours.'
                        // );
                    } else {
                        //Partial Refund if mentee cancel the order within 12 hours
                        refundRatio = 0.7;
                        mentorTransferRatio = 1 - refundRatio;
                    }
                }
            }
        }

        //Notify the mentor and mentee about this bad news via websocket and email.
        //Need to rephrase here.
        const linkMentor = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${orderDetail.order.id}`;
        const linkMentee = `${envConfigObj().general.frontendHost}/#/order-details/${orderDetail.order.id}`;
        const notificationContentMentor = `An order has just been canceled. Click <a href="${linkMentor}" target="_blank">here</a> to check the order detail.`;
        const notificationContentMentee = `An order has just been canceled. Click <a href="${linkMentee}" target="_blank">here</a> to check the order detail.`;
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentor.userId,
            notificationContentMentor
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentor.user.email,
            notificationContentMentor
        );
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentee.userId,
            notificationContentMentee
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentee.user.email,
            notificationContentMentee
        );

        this.orderService.cancelOrder(orderId, orderDetail.meetings);
        //Refund to mentee:
        await this.stripeService.menteeRefund(
            orderDetail.order.paymentSession,
            refundRatio
        );
        // Transfer 30% to mentor
        if (mentorTransferRatio != 0) {
            await this.stripeService.sendMoneyToMentor(
                orderDetail.order.totalPrice * mentorTransferRatio,
                orderDetail.order.mentor.userId
            );
        }

        // Write to mentee and mentor regarding the refund.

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
            throw new ForbiddenException('The user is not the mentor of this order.');
        }

        if (orderDetail.order.orderStatus.name != 'Pending Approval') {
            throw new BadRequestException(
                'This order is not pending approval. You cannot approve this order.'
            );
        }

        this.orderService.approveOrder(orderId, orderDetail.meetings);
        //Notify the mentee and mentor about this good news via websocket and email.
        //Need to rephrase here.

        //Generate Meeting Event ics file
        const events: EventForICS[] = [];
        const meetings = orderDetail.meetings;
        meetings.forEach(meeting => {
            const event: EventForICS = {
                title:
                    'Callmentor meeting between ' +
                    orderDetail.order.mentor.user.firstName +
                    ' ' +
                    orderDetail.order.mentor.user.lastName +
                    ' and ' +
                    orderDetail.order.mentee.user.firstName +
                    ' ' +
                    orderDetail.order.mentee.user.lastName,
                description: orderDetail.order.service.serviceType.name,
                startUTC: meeting.start,
                endUTC: meeting.end,
                mentorName:
                orderDetail.order.mentor.user.firstName + ' ' + orderDetail.order.mentor.user.lastName,
                menteeName:
                orderDetail.order.mentee.user.firstName + ' ' + orderDetail.order.mentee.user.lastName,
                mentorEmail: orderDetail.order.mentor.user.email,
                menteeEmail: orderDetail.order.mentee.user.email,
            };
            events.push(event);
        });
        const icsString = this.icsService.createEvents(events);


        const link = `${envConfigObj().general.frontendHost}/#/cospace`;
        const notificationContentToMentee = `Congratulations! Your mentor ${orderDetail.order.mentor.user.firstName} ${orderDetail.order.mentor.user.lastName} has just approved your order! Now you can check the upcoming events at <a href="${link}" target="_blank">Cospace</a>. `;
        const notificationContentToMentor = `Here is your upcoming meeting detail with your mentee: ${orderDetail.order.mentee.user.firstName} ${orderDetail.order.mentee.user.lastName}. You can also check the upcoming events at <a href="${link}" target="_blank">Cospace</a>. `;
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentee.user.email,
            notificationContentToMentee,
            icsString
        );
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentor.userId,
            notificationContentToMentor
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentor.user.email,
            notificationContentToMentor,
            icsString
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
            throw new ForbiddenException('The user is not the mentor of this order.');
        }

        if (orderDetail.order.orderStatus.name != 'Pending Approval') {
            throw new BadRequestException(
                'This order is not pending approval. If you want to cancel this order, please use cancel order button.'
            );
        }

        this.orderService.rejectOrder(orderId, orderDetail.meetings);
        //Notify the mentee about this bad news via websocket and email.
        //Need to rephrase here.
        const link = `${envConfigObj().general.frontendHost}/`;
        const notificationContentToMentee = `Sorry, ${orderDetail.order.mentor.user.firstName} ${orderDetail.order.mentor.user.lastName} has just rejected your order. Rejections happen often, so please don't be discouraged. Feel free to choose another mentor on <a href="${link}" target="_blank">Callmentor</a>! The cost of your order will be refunded within 1 hours.`;
        this.realtimeService.publishNotificationToUserViaSocket(
            orderDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            orderDetail.order.mentee.user.email,
            notificationContentToMentee
        );

        //Full refund to mentee:
        await this.stripeService.menteeRefund(orderDetail.order.paymentSession);

        return { status: 'Done' };
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/rescheduleMeeting')
    public async rescheduleMeeting(
        @CurrentUser() user: CurrentUserType,
        @Body() meetingPayload: any
    ) {
        if (!meetingPayload.meetingId || !meetingPayload.start) {
            throw new BadRequestException('Argument missing');
        }

        //Check if the user is the mentee of this order
        const meetingDetail = await this.orderService.getMeetingDetails(
            meetingPayload.meetingId
        );
        if (!meetingDetail.order || meetingDetail.order.mentee.userId != user.id) {
            throw new BadRequestException('The user is not the mentee of this meeting.');
        }

        //Check if this meeting has already been rescheduled.
        if (meetingDetail.rescheduledStart) {
            throw new BadRequestException('You can only reschedule the meeting once.');
        }

        const now = new Date();
        now.setHours(now.getHours() + 12); //12 hours later
        if (meetingDetail.start < now) {
            throw new BadRequestException(
                'You can only reschedule the meeting at least 12 hours before the meeting starts.'
            );
        }

        const meeting = await this.orderService.rescheduleMeeting(
            meetingDetail,
            meetingPayload.start
        );

        //Update ZOOM session?

        //Notify the mentor about this bad news via websocket and email.
        const link = `${envConfigObj().general.frontendHost}/#/mentor/order-details/${meetingDetail.order.id}`;
        const notificationContentToMentor = `<p>Your mentee ${meetingDetail.order.mentee.user.firstName} ${meetingDetail.order.mentee.user.lastName} has just requested a meeting reschedule with you! Please go to <a href="${link}" target="_blank">order</a> and confirm the order.</p> <p>PS: If the new proposed start time is not responded to within 12 hours of the meeting start time, the new proposal will be automatically rejected.</p>`;
        this.realtimeService.publishNotificationToUserViaSocket(
            meetingDetail.order.mentor.userId,
            notificationContentToMentor
        );
        this.notificationService.writeNotification(
            user.id,
            meetingDetail.order.mentor.user.email,
            notificationContentToMentor
        );

        return meeting;
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/acceptRescheduledMeeting/:meetingId')
    public async acceptRescheduledMeeting(
        @CurrentUser() user: CurrentUserType,
        @Param('meetingId') meetingId: number
    ) {
        //Check if the user is the mentor of this order
        const meetingDetail = await this.orderService.getMeetingDetails(meetingId);
        if (!meetingDetail.order || meetingDetail.order.mentor.userId != user.id) {
            throw new BadRequestException('The user is not the mentor of this meeting.');
        }

        //Check if there is a reschedule request
        if (
            !meetingDetail.rescheduledStart ||
            meetingDetail.meetingStatus.name != 'Rescheduling'
        ) {
            throw new BadRequestException(
                'You can only accept a new meeting time when the meeting has a rescheduled request.'
            );
        }

        const now = new Date();
        now.setHours(now.getHours() + 12); //12 hours later
        if (meetingDetail.rescheduledStart > meetingDetail.start) {
            if (meetingDetail.start < now) {
                throw new BadRequestException(
                    'There are no more then 12 hours left before the old meeting time. The new time has been automatically rejected.'
                );
            }
        } else {
            if (meetingDetail.rescheduledStart < now) {
                throw new BadRequestException(
                    'There are no more then 12 hours left before the pending rescheduled meeting time. The new time has been automatically rejected.'
                );
            }
        }

        const meeting = await this.orderService.acceptRescheduledMeeting(meetingDetail);

        const zoomMeeting = meeting.zoomMeeting;
        const newMeetingInfo = this.orderService.generateZoomMeetingInfo(
            meeting.order.service,
            meeting.start
        );
        await this.zoomMeetingService.updateMeetingTime(zoomMeeting, newMeetingInfo);

        const orderDetail = await this.orderService.getOrderDetails(meeting.orderId);
        const order = orderDetail.order;
        const serviceType = order.service.serviceType.name;
        //Generate Meeting Event ics file
        const events: EventForICS[] = [];
        const meetings = order.meeting;
        meetings.forEach(meeting => {
            const event: EventForICS = {
                title:
                    'Callmentor meeting between ' +
                    order.mentor.user.firstName +
                    ' ' +
                    order.mentor.user.lastName +
                    ' and ' +
                    order.mentee.user.firstName +
                    ' ' +
                    order.mentee.user.lastName,
                description: serviceType,
                startUTC: meeting.start,
                endUTC: meeting.end,
                mentorName:
                    order.mentor.user.firstName + ' ' + order.mentor.user.lastName,
                menteeName:
                    order.mentee.user.firstName + ' ' + order.mentee.user.lastName,
                mentorEmail: order.mentor.user.email,
                menteeEmail: order.mentee.user.email,
            };
            events.push(event);
        });
        const icsString = this.icsService.createEvents(events);

        //Let mentee know about the approved changes
        const link = `${envConfigObj().general.frontendHost}/#/order-details/${order.id}`;
        const notificationContentToMentee = `Congratulations! Your mentor has just approved the new rescheduled time! The meeting start time has been set to your newer proposed time as shown above. You can check the upcoming event at <a href="${link}" target="_blank">Cospace</a>. `;
        const notificationContentToMentor = `You have approved a rescheduled meeting Time. The meeting start time has been set to your newer proposed time as shown above. You can check the upcoming event at <a href="${link}" target="_blank">Cospace</a>. `;
        const meetingLinkMentor = `${envConfigObj().general.frontendHost}/#/mentor/zoom-meeting/${meetingId}`;
        const meetingLinkMentee = `${envConfigObj().general.frontendHost}/#/zoom-meeting/${meetingId}`;
        this.realtimeService.publishNotificationToUserViaSocket(
            meetingDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            meetingDetail.order.mentee.user.email,
            notificationContentToMentee,
            icsString,
            meetingLinkMentee
        );
        this.realtimeService.publishNotificationToUserViaSocket(
            meetingDetail.order.mentor.userId,
            notificationContentToMentor
        );
        this.notificationService.writeNotification(
            user.id,
            meetingDetail.order.mentor.user.email,
            notificationContentToMentor,
            icsString,
            meetingLinkMentor
        );

        return meeting;
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/rejectRescheduledMeeting/:meetingId')
    public async rejectRescheduledMeeting(
        @CurrentUser() user: CurrentUserType,
        @Param('meetingId') meetingId: number
    ) {
        //Check if the user is the mentor of this order
        const meetingDetail = await this.orderService.getMeetingDetails(meetingId);
        if (!meetingDetail.order || meetingDetail.order.mentor.userId != user.id) {
            throw new BadRequestException('The user is not the mentor of this meeting.');
        }

        //Check if there is a reschedule request
        if (
            !meetingDetail.rescheduledStart ||
            meetingDetail.meetingStatus.name != 'Rescheduling'
        ) {
            throw new BadRequestException(
                'You can only reject a new meeting time when the meeting has a rescheduled request.'
            );
        }

        const meeting = await this.orderService.rejectRescheduledMeeting(meetingDetail);
        const orderDetail = await this.orderService.getOrderDetails(meeting.orderId);
        const order = orderDetail.order;
        const serviceType = order.service.serviceType.name;
        //Generate Meeting Event ics file
        const events: EventForICS[] = [];
        const meetings = order.meeting;
        meetings.forEach(meeting => {
            const event: EventForICS = {
                title:
                    'Callmentor meeting between ' +
                    order.mentor.user.firstName +
                    ' ' +
                    order.mentor.user.lastName +
                    ' and ' +
                    order.mentee.user.firstName +
                    ' ' +
                    order.mentee.user.lastName,
                description: serviceType,
                startUTC: meeting.start,
                endUTC: meeting.end,
                mentorName:
                    order.mentor.user.firstName + ' ' + order.mentor.user.lastName,
                menteeName:
                    order.mentee.user.firstName + ' ' + order.mentee.user.lastName,
                mentorEmail: order.mentor.user.email,
                menteeEmail: order.mentee.user.email,
            };
            events.push(event);
        });
        const icsString = this.icsService.createEvents(events);
        //Let mentee know about the approved changes
        const link = `${envConfigObj().general.frontendHost}/#/order-details/${order.id}`;
        const notificationContentToMentee = `Sorry, your mentor has just declined the new rescheduled time. The meeting will start at the original time as shown above. Please go to <a href="${link}" target="_blank">order</a> and check details.`;
        const meetingLinkMentee = `${envConfigObj().general.frontendHost}/#/zoom-meeting/${meetingId}`;
        this.realtimeService.publishNotificationToUserViaSocket(
            meetingDetail.order.mentee.userId,
            notificationContentToMentee
        );
        this.notificationService.writeNotification(
            user.id,
            meetingDetail.order.mentee.user.email,
            notificationContentToMentee,
            icsString,
            meetingLinkMentee
        );

        return meeting;
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/numOfOrders')
    public async getNumberOfOrdersThisMonth(
        @CurrentUser() user: CurrentUserType
    ): Promise<number> {
        return await this.orderService.getNumberOfOrdersFinishedThisMonth(user);
    }

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Post('/report')
    async createReport(
        @Body() reportBody: ReportDto,
        @CurrentUser() user: CurrentUserType
    ) {
        //Check if the order belongs to the user.
        if (!this.orderService.hasAccessToOrder(reportBody.orderId, user.id)) {
            throw new ForbiddenException('The order does not belong to the user');
        }
        return await this.orderService.createReport(user, reportBody);
    }
}
