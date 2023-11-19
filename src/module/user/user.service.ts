import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/entity/user.entity';

@Injectable()
export class UserService {
    @InjectRepository(User)
    private userRepo: Repository<User>;

    async create(createUserDto?: CreateUserDto) {
        await this.userRepo.insert({
            email: 'lalala@lalala',
            passwordHashed: '666',
            firstName: 'aaa',
            lastName: 'bbb',
        });
        return 'This action has added a new user';
    }

    findAll() {
        return '';
    }

    findOne(id?: number) {
        return this.userRepo.findOne({ where: { firstName: 'aaa' } });
    }

    update(id: number, updateUserDto: UpdateUserDto) {
        return `This action updates a #${id} user`;
    }

    remove(id: number) {
        return `This action removes a #${id} user`;
    }
}
