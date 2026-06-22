import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'TheaterMegaSecretKey2026',
    });
  }

  async validate(payload: any) {
    // Return the user payload info to be populated on req.user
    return {
      userId: payload.sub,
      username: payload.username,
      roles: payload.roles,
      rights: payload.rights,
    };
  }
}
