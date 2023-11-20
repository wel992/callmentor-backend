import {
    Controller,
    Post,
    Body,
    Query,
    Inject,
    BadRequestException,
    Logger,
} from '@nestjs/common';
import { loginService } from './login.service';
import { loginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

/**
 * TODO: Restful抽象为Session，也就是登录登出
 */
@Controller()
export class loginController {
    constructor(
        private readonly loginService: loginService,
        @Inject(JwtService) private readonly jwtService: JwtService
    ) {}

    /**
     * login (createSession)
     * @param loginDto
     * @returns token obj
     */
    @Post('/login')
    async login(@Body() loginBodyObj: loginDto) {
        const { username, password } = loginBodyObj;
        Logger.log(loginBodyObj);
        if (!username) throw new BadRequestException('lululalalalalala');
        return {
            name: this.loginService.create(loginBodyObj),
            token: await this.jwtService.signAsync({
                user: {
                    id: 'id',
                    username: 'lalala',
                },
            }),
            // msg: 'login success',
        };
    }

    /**
     * TODO: Confirm how to logout
     * @param id
     * @returns
     */
    @Post('/logout')
    logout(@Query('id') id: string) {
        console.log(id);
        // if (!id) {
        //     throw new HttpException(
        //         {
        //             status: HttpStatus.FORBIDDEN,
        //         },
        //         HttpStatus.FORBIDDEN
        //     );
        // }

        // return this.loginService.remove(parseInt(id));
        return this.loginService.remove(parseInt(id));
    }
}
