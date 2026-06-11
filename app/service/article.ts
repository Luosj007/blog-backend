import { Service } from 'egg';
import { Op } from 'sequelize';

export default class ArticleService extends Service {
  // 获取公开文章列表（支持分页、分类筛选、标题搜索）
  async getPublishedList(page: number = 1, pageSize: number = 10, categoryId?: number, keyword?: string) {
    const { ctx } = this;
    const offset = (page - 1) * pageSize;
    const where: any = { status: 'published' };
    if (categoryId) where.category_id = categoryId;
    if (keyword) {
      where.title = { [Op.like]: `%${keyword}%` };
    }
    const { rows, count } = await ctx.model.Article.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      order: [['updated_at', 'DESC']],
      include: [
        { model: ctx.model.Category, as: 'category', attributes: ['id', 'name'] },
        { model: ctx.model.User, as: 'user', attributes: ['id', 'username', 'status'] },
      ],
    });
    return { list: rows, total: count };
  }

  // 获取全部文章列表（管理员用）
  async getAdminList(page: number = 1, pageSize: number = 10) {
    const { ctx } = this;
    const offset = (page - 1) * pageSize;
    const { rows, count } = await ctx.model.Article.findAndCountAll({
      offset,
      limit: pageSize,
      order: [['updated_at', 'DESC']],
      include: [
        { model: ctx.model.Category, as: 'category', attributes: ['id', 'name'] },
        { model: ctx.model.User, as: 'user', attributes: ['id', 'username'] },
      ],
    });
    return { list: rows, total: count };
  }

  // 获取单篇文章（权限在 Controller 中判断）
  async getById(id: number) {
    const { ctx } = this;
    const article = await ctx.model.Article.findByPk(id, {
      include: [
        { model: ctx.model.Category, as: 'category' },
        { model: ctx.model.User, as: 'user', attributes: ['id', 'username', 'status'] },
      ],
    });
    if (!article) throw new Error('文章不存在');
    return article;
  }

  // 创建文章
  async create(data: { title: string; content: string; category_id: number }, userId: number, role: string) {
    const { ctx } = this;
    const status = role === 'admin' ? 'published' : 'pending';
    const article = await ctx.model.Article.create({
      ...data,
      user_id: userId,
      status,
    });
    return article;
  }

  // 更新文章
  async update(id: number, data: { title?: string; content?: string; category_id?: number; status?: string }, userId: number, role: string) {
    const { ctx } = this;
    const article = await ctx.model.Article.findByPk(id);
    if (!article) throw new Error('文章不存在');
    if (role !== 'admin') {
      if (article.user_id !== userId) throw new Error('无权修改此文章');
      if (!['pending', 'rejected'].includes(article.status)) throw new Error('当前状态的文章不可编辑');
    }
    if (role !== 'admin') {
      article.status = 'pending';
    } else {
      if (data.status) article.status = data.status;
    }
    if (data.title !== undefined) article.title = data.title;
    if (data.content !== undefined) article.content = data.content;
    if (data.category_id !== undefined) article.category_id = data.category_id;
    await article.save();
    return article;
  }

  // 删除文章
  async delete(id: number, userId: number, role: string) {
    const { ctx } = this;
    const article = await ctx.model.Article.findByPk(id);
    if (!article) throw new Error('文章不存在');
    if (role !== 'admin' && article.user_id !== userId) throw new Error('无权删除此文章');
    await article.destroy();
    return true;
  }

  // 审核通过
  async approve(id: number) {
    const { ctx } = this;
    const article = await ctx.model.Article.findByPk(id);
    if (!article) throw new Error('文章不存在');
    if (article.status !== 'pending') throw new Error('只能审核待审核状态的文章');
    article.status = 'published';
    await article.save();
    return article;
  }

  // 审核拒绝
  async reject(id: number) {
    const { ctx } = this;
    const article = await ctx.model.Article.findByPk(id);
    if (!article) throw new Error('文章不存在');
    if (article.status !== 'pending') throw new Error('只能审核待审核状态的文章');
    article.status = 'rejected';
    await article.save();
    return article;
  }
}