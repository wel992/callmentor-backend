import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { WebSocketServer } from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { RealtimeGateway } from './realtime.gateway';

@Injectable()
export class RealtimeService {
    constructor(
        @Inject(RealtimeGateway)
        private realtimeGateway: RealtimeGateway
    ) {}

    /**
     * Push a real-time notification to the web socket of the target user, if the user is online with a active socket.
     * @param targetUserEmail
     * @param notificationContent
     */
    async publishNotificationToUserViaSocket(
        userId: number,
        notificationContent: string
    ) {
        const sockets = await this.realtimeGateway.server.of('/').fetchSockets();
        sockets.forEach(socket => {
            if (socket.data.userId == userId) {
                socket.emit('notification', notificationContent);
                return;
            }
        });
    }
}
