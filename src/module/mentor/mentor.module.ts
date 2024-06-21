import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Mentor } from '@/entity/mentor.entity';
import { MentorReview } from '@/entity/mentorReview.entity';
import { MentorStatus } from '@/entity/mentorStatus.entity';
import { MentorService } from './mentor.service';
import { MentorController } from './mentor.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Mentor, MentorReview, MentorStatus]), AuthModule],
    providers: [MentorService],
    controllers: [MentorController],
    exports: [],
})
export class MentorModule {}
