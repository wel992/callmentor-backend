import { Module } from '@nestjs/common';
import { GeneralEntityController } from './generalEntity.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [TypeOrmModule.forFeature(), AuthModule],
    providers: [],
    controllers: [GeneralEntityController],
})
export class GeneralEntityModule {}
