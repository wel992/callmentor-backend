import { Module } from '@nestjs/common';
import { StripeService } from './stripe.service';
import { StripeController } from './stripe.controller';
import { Mentor } from '@/entity/mentor.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MentorStatus } from '@/entity/mentorStatus.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Mentor, MentorStatus])],
    controllers: [StripeController],
    providers: [StripeService],
    exports: [StripeService],
})
export class StripeModule {}
