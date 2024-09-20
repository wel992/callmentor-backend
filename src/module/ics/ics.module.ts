import { Module } from '@nestjs/common';
import { IcsService } from './ics.service';
import { Meeting } from '@/entity/meeting.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IcsController } from './ics.controller';
import { Mentor } from '@/entity/mentor.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Meeting, Mentor])],
    controllers: [IcsController],
    providers: [IcsService],
    exports: [IcsService],
})
export class IcsModule {}
