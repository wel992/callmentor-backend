import { Module } from '@nestjs/common';
import { IcsService } from './ics.service';
import { IcsController } from './ics.controller';
import { Meeting } from '@/entity/meeting.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
    imports: [TypeOrmModule.forFeature([Meeting])],
    controllers: [IcsController],
    providers: [IcsService],
    exports: [IcsService],
})
export class IcsModule {}
