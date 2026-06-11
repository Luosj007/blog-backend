import { Context } from 'egg';

export default () => {
  return async (ctx: Context, next: () => Promise<void>) => {
    if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
      ctx.status = 403;
      ctx.body = { code: 403, msg: '需要管理员权限' };
      return;
    }

    await next();
  };
};
