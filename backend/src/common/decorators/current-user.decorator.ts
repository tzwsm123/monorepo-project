import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthRequestUser } from '../../modules/auth/jwt.strategy';

/**
 * 从 request.user 取出当前登录用户（由 JwtStrategy.validate 写入）
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthRequestUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as AuthRequestUser;
  },
);
