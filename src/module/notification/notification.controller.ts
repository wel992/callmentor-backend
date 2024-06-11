import {
    Controller,
    UseGuards,
    Get,
    Post,
} from '@nestjs/common';
import { CurrentUser } from '@/decorators/currentUser.decorator';
import { CurrentUserType } from '@/decorators/currentUserType';
import { AuthGuard } from '@nestjs/passport';
import { LoggedInGuard } from '@/guards/loggedIn.guard';
import { NotificationService } from '../notification/notification.service';

@Controller('notification')
export class NotificationController {
    constructor(
        private readonly notificationService: NotificationService
    ) {}

    @UseGuards(AuthGuard('jwt'), LoggedInGuard())
    @Get('/get')
    async getNotifications(@CurrentUser() user: CurrentUserType) {
        return this.notificationService.getAllNotifications(user);
    }

}
