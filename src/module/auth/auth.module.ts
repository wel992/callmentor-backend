import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '@/entity/user.entity';
import { OneTimePassword } from '@/entity/oneTimePassword.entity';
import { LocalStorage } from './local.strategy';
import { JwtStorage } from './jwt.strategy';
import { UserRole } from '@/entity/userRole.entity';
import { Permission } from '@/entity/permission.entity';
import { Mentee } from '@/entity/mentee.entity';
import { Mentor } from '@/entity/mentor.entity';
import { MentorReview } from '@/entity/mentorReview.entity';
import { School } from '@/entity/school.entity';
import { GoogleStrategy } from './google.strategy';
import { LinkedinStrategy } from './linkedin.strategy';
import { ExternalLogin } from '@/entity/externalLogin.entity';
import { PasswordResetToken } from '@/entity/passwordResetToken.entity';
import { Notification } from '@/entity/notification.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            User,
            OneTimePassword,
            UserRole,
            Permission,
            Mentor,
            Mentee,
            MentorReview,
            School,
            ExternalLogin,
            PasswordResetToken,
            Notification,
        ]),
    ],
    controllers: [AuthController],
    providers: [AuthService, LocalStorage, JwtStorage, GoogleStrategy, LinkedinStrategy],
    exports: [AuthService],
})
export class AuthModule {}
