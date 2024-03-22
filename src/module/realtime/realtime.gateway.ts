import { WebSocketGateway, OnGatewayConnection, WebSocketServer, SubscribeMessage, OnGatewayDisconnect, MessageBody } from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { AuthService } from '../auth/auth.service';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@/entity/user.entity';
import { GoogleDriveService } from '../google/googleDrive.service';
import { GeneralEntityService } from '../generalEntity/generalEntity.service';
import { OrderService } from '../order/order.service';
import { CurrentUserType } from '@/decorators/currentUserType';
import { ObjectLiteral } from 'typeorm';
//import { RealtimeService } from './realtime.service';


@WebSocketGateway()
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect{

  @WebSocketServer()
  server: Server;

  constructor(
    private authService: AuthService, 
    private orderService: OrderService,
    private jwtService: JwtService, 
    private googleDriveService: GoogleDriveService, 
    private generalEntityService:GeneralEntityService,
    ){}

  @SubscribeMessage('message')
  handleMessage(socket: Socket){
    socket.emit('message', 'test message from server');
  }


  async handleConnection(socket: Socket) {
      try{
          const user = await this.authorizeFromJWT(socket.handshake.headers.authorization);
          if(!user){
            socket.emit('error', new UnauthorizedException());
            return this.disconnect(socket);
          }
          else{
            socket.emit('message', 'Welcome: ' + user.firstName + ' ' + user.lastName);
          }
      }
      catch{
        socket.emit('error', new UnauthorizedException());
        return this.disconnect(socket);
      }
      console.log('On Connect');
  }
  
  handleDisconnect(socket:Socket){
      socket.emit('message', 'Bye');
      this.disconnect(socket);
      console.log('On Disconnect');
  }

  

  @SubscribeMessage('fileaccess')
  async handleEvent(socket:Socket, payload:any){
      let data = JSON.parse(payload);
      if(data.orderId == undefined || data.releaseAccess == undefined){
        socket.emit('error', 'Incorrect Message Format.');
        return;
      }
      const user = await this.authorizeFromJWT(socket.handshake.headers.authorization);
      //If user is not authorized
      if(!user){
        socket.emit('error', new UnauthorizedException());
        return this.disconnect(socket);
      }
      // const orderRelatedToTheFolder = await this.orderService.getOrderByGoogleDriveFolderId(data.folderId);
      // //Reject but not disconnect
      // if(!orderRelatedToTheFolder){
      //   socket.emit('error', new UnauthorizedException());
      //   return;
      // }
      var order:ObjectLiteral;
      try{
          order = await this.generalEntityService.get(
          user,
          'Order',
          data.orderId,
          true
        );
      }
      catch (err) {
        socket.emit('error', new UnauthorizedException());
        return this.disconnect(socket);
      }

      //Publish the folder
      if(data.releaseAccess){
        socket.join(order.googleDriveFolderId);
        this.googleDriveService.addGlobalAccess(order.googleDriveFolderId);
        socket.emit('message', 'success');
      }
      //Restrict the folder
      else{
        this.leaveRoomAndCheckAccess(socket, order.googleDriveFolderId)
        socket.emit('message', 'success');
      }
  }

  private disconnect(socket: Socket){
    this.leaveAllRoomsAndCheckAccess(socket);
    socket.disconnect();
  }

  private leaveRoomAndCheckAccess(socket: Socket, folderId: string){
    socket.leave(folderId);
    if(!this.server.sockets.adapter.rooms.get(folderId) || this.server.sockets.adapter.rooms.get(folderId).size == 0){
      //There is a room created named with socket id automatically upon socket connection
      if(folderId != socket.id){
        this.googleDriveService.removeGlobalAccess(folderId);
        console.log(folderId + ' is closed for global viewing')
      }
    }
  }

  private leaveAllRoomsAndCheckAccess(socket: Socket){
    socket.rooms.forEach(folderId =>{
      if(folderId != socket.id){
        this.leaveRoomAndCheckAccess(socket, folderId);
        console.log(folderId);
      }
    });
  }
 
  private async authorizeFromJWT(jwt:string) : Promise<CurrentUserType>{
    jwt = jwt.slice(7);
    const payload = this.jwtService.verify(jwt, {
      secret: process.env.JWT_SECRET,
    });
    if(payload && payload.id){
      return this.authService.authorize({'id': payload.id});
    }
    else{
      return null;
    }
  }
  // Implement other Socket.IO event handlers and message handlers
}