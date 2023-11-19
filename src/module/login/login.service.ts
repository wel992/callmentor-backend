import { Injectable } from '@nestjs/common';
import { loginDto } from './dto/login.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class loginService {
    create(createSessionDto: loginDto) {
        console.log('created');

        return 'This action adds a new session';
    }

    findAll() {
        return `This action returns all session`;
    }

    findOne(id: number) {
        return `This action returns a #${id} session`;
    }

    update(id: number, updateSessionDto: UpdateSessionDto) {
        return `This action updates a #${id} session`;
    }

    remove(id?: number) {
        return `This action removes a #${id} session`;
    }
}
