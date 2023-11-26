import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { OneTimePassword } from '@/entity/oneTimePassword.entity';
import { LocalStorage } from './local.strategy';
import { JwtStorage } from './jwt.strategy';

@Module({
    imports: [TypeOrmModule.forFeature([User, OneTimePassword])],
    controllers: [AuthController],
    providers: [AuthService, LocalStorage, JwtStorage],
})
export class AuthModule {}
