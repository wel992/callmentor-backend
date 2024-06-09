import {
    WebSocketGateway,
    OnGatewayConnection,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { ForbiddenException, Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { GoogleDriveService } from '../google/googleDrive.service';
import { GeneralEntityService } from '../generalEntity/generalEntity.service';
import { CurrentUserType } from '@/decorators/currentUserType';
import { ObjectLiteral } from 'typeorm';
import { SocketFileAccessRequest } from './dto/socket.dto';
import { envConfigObj } from '@/config';
//import { RealtimeService } from './realtime.service';

@WebSocketGateway({ cors: { origin: envConfigObj().general.frontendHost } })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    constructor(
        private authService: AuthService,
        private jwtService: JwtService,
        private googleDriveService: GoogleDriveService,
        private generalEntityService: GeneralEntityService
    ) {}

    @SubscribeMessage('message')
    handleMessage(socket: Socket) {
        socket.emit('message', 'test message from server');
    }

    async handleConnection(socket: Socket) {
        console.log('start connecting...');
        try {
            const user = await this.authorizeFromJWT(
                socket.handshake.headers.authorization
            );
            if (!user || user.id < 0) {
                socket.emit('error', new UnauthorizedException());
                this.leaveAllRoomsAndCheckAccess(socket);
                return socket.disconnect();
            } else {
                socket.data = user;
                socket.emit(
                    'message',
                    'Welcome: ' + user.firstName + ' ' + user.lastName
                );
            }
        } catch {
            socket.emit('error', new UnauthorizedException());
            this.leaveAllRoomsAndCheckAccess(socket);
            return socket.disconnect();
        }
        console.log('On Connect: ' + socket.id);

        socket.on('fileaccess', (arg1, callback) => {
            this.handleFileAccessEvent(socket, arg1);
        });

        socket.on('disconnecting', () => {
            this.leaveAllRoomsAndCheckAccess(socket);
        });
    }

    handleDisconnect(socket: Socket) {
        console.log('On Disconnect: ' + socket.id);
    }

    private async handleFileAccessEvent(socket: Socket, payload: any) {
        const data = payload as SocketFileAccessRequest;
        if (data.orderId == undefined || data.releaseAccess == undefined) {
            socket.emit('fileaccess', 'Error: Incorrect Message Format.');
            return;
        }
        const user = await this.authorizeFromJWT(socket.handshake.headers.authorization);
        //If user is not authorized
        if (!user || user.id < 0) {
            socket.emit('fileaccess', new UnauthorizedException());
            socket.disconnect();
            return;
        }

        let order: ObjectLiteral;
        try {
            order = await this.generalEntityService.get(
                user,
                'Order',
                data.orderId,
                true
            );
        } catch (err) {
            socket.emit('fileaccess', new ForbiddenException());
            socket.disconnect();
            return;
        }

        //Publish the folder
        if (data.releaseAccess) {
            socket.join(order.googleDriveFolderId);
            this.googleDriveService.addGlobalAccess(order.googleDriveFolderId);
            console.log(order.googleDriveFolderId + ' is opened for global viewing');
            socket.emit('fileaccess', 'success');
            return;
        }
        //Restrict the folder
        else {
            this.leaveRoomAndCheckAccess(socket, order.googleDriveFolderId);
            socket.emit('fileaccess', 'success');
            return;
        }
    }

    private leaveRoomAndCheckAccess(socket: Socket, folderId: string) {
        socket.leave(folderId);
        if (
            !this.server.sockets.adapter.rooms.get(folderId) ||
            this.server.sockets.adapter.rooms.get(folderId).size == 0
        ) {
            //There is a room created named with socket id automatically upon socket connection
            if (folderId != socket.id) {
                this.googleDriveService.removeGlobalAccess(folderId);
                console.log(folderId + ' is closed for global viewing');
            }
        }
    }

    private leaveAllRoomsAndCheckAccess(socket: Socket) {
        socket.rooms.forEach(folderId => {
            if (folderId != socket.id) {
                this.leaveRoomAndCheckAccess(socket, folderId);
            }
        });
    }

    private async authorizeFromJWT(jwt: string): Promise<CurrentUserType> {
        jwt = jwt.slice(7);
        const payload = this.jwtService.verify(jwt, {
            secret: envConfigObj().jwt.secret,
        });
        if (payload && payload.id) {
            return this.authService.authorize({ id: payload.id });
        } else {
            return null;
        }
    }
    // Implement other Socket.IO event handlers and message handlers
}
