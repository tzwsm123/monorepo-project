import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

/** JWT 载荷（签发时写入 token 的内容） */
export type JwtPayload = {
  /** 用户主键，对应 User.id */
  sub: number;
  /** 用户名，便于日志与展示 */
  username: string;
};

/** 鉴权通过后挂到 request.user 上的当前用户 */
export type AuthRequestUser = {
  /** 当前登录用户 id */
  userId: number;
  /** 当前登录用户名 */
  username: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', 'nest-learning-secret'),
    });
  }

  /** 校验通过后返回的对象会成为 request.user */
  validate(payload: JwtPayload): AuthRequestUser {
    return { userId: payload.sub, username: payload.username };
  }
}
