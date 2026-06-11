import { Service } from 'egg';
import bcrypt from 'bcryptjs';

export default class AuthService extends Service {
  async login(username: string, password: string) {
    const { ctx } = this;
    const user = await ctx.model.User.findOne({ where: { username } });
    if (!user) throw new Error('用户名或密码错误');
    if (user.status === 'banned') throw new Error('账号已被禁用');
    const passwordMatched = await bcrypt.compare(password, user.password);
    if (!passwordMatched) throw new Error('用户名或密码错误');
    const token = ctx.app.jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      ctx.app.config.jwt.secret as string,
      { expiresIn: '7d' }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    };
  }

  async register(username: string, password: string, email: string) {
    const { ctx } = this;
    if (username.toLowerCase() === 'admin') throw new Error('该用户名为保留名称，无法使用');
    const existingUser = await ctx.model.User.findOne({ where: { username } });
    if (existingUser) throw new Error('用户名已存在');
    const existingEmail = await ctx.model.User.findOne({ where: { email } });
    if (existingEmail) throw new Error('该邮箱已被注册');
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await ctx.model.User.create({
      username,
      password: hashedPassword,
      email,
      role: 'user',
      status: 'active',
    });

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
    };
  }

  async getCurrentUser(userId: number) {
    const user = await this.ctx.model.User.findByPk(userId, {
      attributes: ['id', 'username', 'email', 'role', 'status'],
    });
    if (!user) throw new Error('用户不存在');
    return user;
  }

// 获取用户列表（分页，按创建时间倒序）
async getUserList(page: number = 1, pageSize: number = 10) {
  const { ctx } = this;
  const offset = (page - 1) * pageSize;
  const { rows, count } = await ctx.model.User.findAndCountAll({
    attributes: ['id', 'username', 'email', 'role', 'status', 'created_at', 'updated_at'],
    offset,
    limit: pageSize,
    order: [['created_at', 'DESC']],
  });
  return { list: rows, total: count };
}

// 更新用户（管理员）
async updateUser(id: number, data: { role?: 'user' | 'admin'; status?: 'active' | 'banned' }) {
  const { ctx } = this;
  const user = await ctx.model.User.findByPk(id);
  if (!user) throw new Error('用户不存在');
  if (data.role !== undefined) user.role = data.role;
  if (data.status !== undefined) user.status = data.status;
  await user.save();
  return user;
}

// 删除用户（管理员）
async deleteUser(id: number) {
  const { ctx } = this;
  const user = await ctx.model.User.findByPk(id);
  if (!user) throw new Error('用户不存在');
  // 防止删除最后一个管理员（可选）
  if (user.role === 'admin') {
    const adminCount = await ctx.model.User.count({ where: { role: 'admin' } });
    if (adminCount <= 1) throw new Error('不能删除最后一个管理员');
  }
  await user.destroy();
  return true;
}  
}