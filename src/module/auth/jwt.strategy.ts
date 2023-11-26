import { Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { StrategyOptions, Strategy, ExtractJwt } from 'passport-jwt';
import { envConfigObj } from '@/config';
import { TokenInfoDto } from './dto/tokenInfo.dto';
import { AuthService } from './auth.service';

export class JwtStorage extends PassportStrategy(Strategy) {
    constructor(
        @Inject(AuthService)
        private readonly authService: AuthService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: envConfigObj().jwt.secret,
        } as StrategyOptions);
    }

    async validate(userInfo: TokenInfoDto) {
        return await this.authService.authorize(userInfo);
    }
}
