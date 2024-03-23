import { Module } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';
import { AuthModule } from '../auth/auth.module';
import { GoogleModule } from '../google/google.module';
import { GeneralEntityModule } from '../generalEntity/generalEntity.module';
import { OrderModule } from '../order/order.module';
import { JwtModule } from '@nestjs/jwt';
//import { RealtimeService } from './realtime.service';

@Module({
  imports:[AuthModule, GoogleModule, GeneralEntityModule, OrderModule, JwtModule],
  providers: [RealtimeGateway],
})
export class RealtimeModule {}