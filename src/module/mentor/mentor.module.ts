import { Module } from '@nestjs/common';
import { MentorInfoController } from './mentor-info.controller';
// import { loginService } from './login.service';
// import { loginController } from './login.controller';

@Module({
    controllers: [MentorInfoController],
    // providers: [],
})
export class MentorModule {}
