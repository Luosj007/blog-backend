import { Context } from 'egg';

export default () => {
  return async (ctx: Context, next: () => Promise<void>) => {
    const authorization = ctx.get('Authorization');
    const token = authorization ? authorization.replace(/^Bearer\s+/i, '') : null;

    if (!token) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '缺少认证令牌' };
      return;
    }

    try {
      const rawPayload = ctx.app.jwt.verify(token, ctx.app.config.jwt.secret as string);
      const decoded = rawPayload as unknown as {
        id: number;
        username: string;
        email: string;
        role: 'user' | 'admin';
      };

      ctx.currentUser = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
      };
      await next();
    } catch (err) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '令牌无效或已过期' };
    }
  };
};
