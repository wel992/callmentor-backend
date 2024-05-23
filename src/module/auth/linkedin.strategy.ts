import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-linkedin-oauth2';
import { config } from 'dotenv';

import { Injectable } from '@nestjs/common';
import { envConfigObj } from '@/config';

config();

@Injectable()
export class LinkedinStrategy extends PassportStrategy(Strategy, 'linkedin') {
    constructor() {
        super({
            clientID: envConfigObj().linkedInSSO.clientId,
            clientSecret: envConfigObj().linkedInSSO.secret,
            callbackURL: envConfigObj().general.host + '/auth/linkedin/callback',
            scope: ['profile', 'email', 'openid'],
        });
    }

    async validate(
        accessToken: string,
        refreshToken: string,
        profile: any,
        done: VerifyCallback
    ): Promise<any> {
        const { givenName, familyName, email, picture, id } = profile;
        const user = {
            email: email,
            firstName: givenName,
            lastName: familyName,
            picture: picture,
            accessToken,
            externalLoginId: id,
            identityProvider: 'LinkedIn',
        };
        done(null, user);
    }
}
