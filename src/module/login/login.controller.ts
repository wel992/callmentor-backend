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
     * 统一return数据格式：Object或者Array
     * Controller作用：
     * 1. 只做返回数据委托
     * 2. 除了返回数据委托，其他和拦截器原理是一样的，相当于进出出来的一个切面，最大程度避免函数side effect
     * 3. 进去的数据：post请求：大部分都是Body。get请求：大部分都是query，少部分是param，
     *      如果直连数据库的模块crud，可以使用其他两个请求：put和delete，因为restful语义是面向资源请求，
     *      很适合直接数据库信息抽象成资源，写crud相关。
     *      并且，进去的数据结构和信息验证，使用pipe和class-validation库做验证
     * 4. 在某个controller方法上可以拿到request对象的header或者整个request对象，可以做一些工作，
     *      但返回数据的时候，很多设置必须拿到Response对象，又会涉及到express和fastify的底层平台对象的直接调用，
     *      所以尽量少用，如果必须要用，请写在显眼和好修改的位置
     * 5. 返回出来的请求：推荐只返回对象，少返回数组，数组的语义上不够清晰，如果要返回数组，推荐先用对象包裹，
     *      时时刻刻使前端拿到的是语义化的对象，对象中的这个数组可以有个语义化的名字
     */
    /**
     * login (createSession)
     * @param loginDto
     * @returns token obj
     */
    @Post('/login')
    async login(@Body() loginBodyObj: loginDto) {
        const { username, password } = loginBodyObj;
        // if (!username) throw new BadRequestException('lululalalalalala');
        return {
            // name: this.loginService.create(loginBodyObj),
            token: await this.jwtService.signAsync({
                user: {
                    id: 'id',
                    username: 'lalala',
                },
            }),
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
