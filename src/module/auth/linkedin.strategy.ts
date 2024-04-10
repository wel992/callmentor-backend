import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-linkedin-oauth2';
import { config } from 'dotenv';

import { Injectable } from '@nestjs/common';

config();

@Injectable()
export class LinkedinStrategy extends PassportStrategy(Strategy, 'linkedin') {

  constructor() {
    super({
      clientID: process.env.LINKEDIN_CLIENT_ID,
      clientSecret: process.env.LINKEDIN_SECRET,
      callbackURL: 'http://localhost:3000/auth/linkedin/callback',
      scope: ['profile', 'email', 'openid'],
    });
  }

  async validate (accessToken: string, refreshToken: string, profile: any, done: VerifyCallback): Promise<any> {
    console.log(profile)
    const { givenName, familyName, email, picture, id } = profile
    const user = {
      email: email,
      firstName: givenName,
      lastName: familyName,
      picture: picture,
      accessToken, 
      externalLoginId : id,
      identityProvider: "linkedin"
    }
    done(null, user);
  }
}