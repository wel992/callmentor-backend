import { Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { AuthModule } from '../auth/auth.module';
import { GoogleModule } from '../google/google.module';
import { GeneralEntityModule } from '../generalEntity/generalEntity.module';
import { JwtModule } from '@nestjs/jwt';
import { RealtimeService } from './realtime.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Server } from 'socket.io';

@Module({
    imports: [
        TypeOrmModule.forFeature([]),
        AuthModule,
        GoogleModule,
        GeneralEntityModule,
        JwtModule,
        Server,
    ],
    providers: [RealtimeGateway, RealtimeService, Server],
    exports: [RealtimeService, Server],
})
export class RealtimeModule {}
