import { Module } from '@nestjs/common';
import { IcsService } from './ics.service';

@Module({
    imports: [],
    controllers: [],
    providers: [IcsService],
    exports: [IcsService],
})
export class IcsModule {}
