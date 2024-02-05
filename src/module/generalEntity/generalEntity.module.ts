import { Module } from '@nestjs/common';
import { GeneralEntityController } from './generalEntity.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { GeneralEntityService } from './generalEntity.service';

@Module({
    imports: [TypeOrmModule.forFeature(), AuthModule],
    providers: [GeneralEntityService],
    controllers: [GeneralEntityController],
    exports: [GeneralEntityService],
})
export class GeneralEntityModule {}
