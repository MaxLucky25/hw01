import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import {
    Strategy,
    type VerifyCallback,
    type Profile,
} from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(configService: ConfigService) {
        super({
            clientID: configService.getOrThrow<string>('integrate.googleId'),
            clientSecret: configService.getOrThrow<string>(
                'integrate.googleSecret'
            ),
            callbackURL: configService.getOrThrow<string>(
                'integrate.callbackUrl'
            ),
            scope: ['email', 'profile'],
        });
    }
    async validate(
        _accessToken: string,
        _refreshToken: string,
        profile: Profile,
        done: VerifyCallback
    ): Promise<void> {
        const user = {
            id: profile.id,
            email: profile.emails?.[0]?.value,
            firstName: profile.name?.givenName,
            lastName: profile.name?.familyName,
            avatar: profile.photos?.[0]?.value,
        };
        done(null, user);
    }
}
