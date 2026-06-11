import { Controller } from 'egg';

export default class AuthController extends Controller {
  // 登录
  async login() {
    const { ctx } = this;
    const { username, password } = ctx.request.body;
    if (!username || !password) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '用户名和密码为必填项' };
      return;
    }
    try {
      const result = await ctx.service.auth.login(username, password);
      ctx.body = { code: 200, msg: '登录成功', data: result };
    } catch (err: any) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: err.message };
    }
  }

  // 注册
  async register() {
    const { ctx } = this;
    const { username, password, email } = ctx.request.body;
    if (!username || !password || !email) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '用户名、密码和邮箱为必填项' };
      return;
    }
    if (password.length < 6) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '密码长度不能少于 6 位' };
      return;
    }
    try {
      const user = await ctx.service.auth.register(username, password, email);
      ctx.status = 201;
      ctx.body = { code: 200, msg: '用户注册成功', data: user };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 获取当前用户
  async current() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '需要登录后访问' };
      return;
    }
    try {
      const user = await ctx.service.auth.getCurrentUser(ctx.currentUser.id);
      ctx.body = { code: 200, msg: '当前用户信息', data: user };
    } catch (err: any) {
      ctx.status = 404;
      ctx.body = { code: 404, msg: err.message };
    }
  }

// 获取所有用户（仅管理员）
async listUsers() {
  const { ctx } = this;
  // 权限验证：只有管理员可访问
  if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
    ctx.status = 403;
    ctx.body = { code: 403, msg: '需要管理员权限' };
    return;
  }
  const page = parseInt(ctx.query.page as string) || 1;
  const pageSize = parseInt(ctx.query.pageSize as string) || 10;
  const result = await ctx.service.auth.getUserList(page, pageSize);
  ctx.body = { code: 200, msg: '获取成功', data: result };
}

// 更新用户（仅管理员）
async updateUser() {
  const { ctx } = this;
  if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
    ctx.status = 403;
    ctx.body = { code: 403, msg: '需要管理员权限' };
    return;
  }
  const id = parseInt(ctx.params.id);
  const { role, status } = ctx.request.body;
  if (!role && !status) {
    ctx.status = 400;
    ctx.body = { code: 400, msg: '请提供要修改的字段（role 或 status）' };
    return;
  }
  try {
    const user = await ctx.service.auth.updateUser(id, { role, status });
    ctx.body = { code: 200, msg: '更新成功', data: user };
  } catch (err: any) {
    ctx.status = 400;
    ctx.body = { code: 400, msg: err.message };
  }
}

// 删除用户（仅管理员）
async deleteUser() {
  const { ctx } = this;
  if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
    ctx.status = 403;
    ctx.body = { code: 403, msg: '需要管理员权限' };
    return;
  }
  const id = parseInt(ctx.params.id);
  try {
    await ctx.service.auth.deleteUser(id);
    ctx.body = { code: 200, msg: '删除成功' };
  } catch (err: any) {
    ctx.status = 400;
    ctx.body = { code: 400, msg: err.message };
  }
}
  
}