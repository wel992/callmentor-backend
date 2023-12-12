import { Module } from '@nestjs/common';
import { FormBuilderController } from './formBuilder.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [TypeOrmModule.forFeature(), AuthModule],
    providers: [],
    controllers: [FormBuilderController],
})
export class FormBuilderModule {}
