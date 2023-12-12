import { PassportStrategy } from '@nestjs/passport';
import { IStrategyOptions, Strategy } from 'passport-local';
import { Inject } from '@nestjs/common';
import { AuthService } from './auth.service';

export class LocalStorage extends PassportStrategy(Strategy) {
    constructor(
        @Inject(AuthService)
        private readonly authService: AuthService
    ) {
        super({
            usernameField: 'username',
            passwordField: 'password',
        } as IStrategyOptions);
    }

    async validate(username: string, password: string) {
        return await this.authService.localAuth({ username, password });
    }
}
