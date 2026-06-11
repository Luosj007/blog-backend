import { Controller } from 'egg';

export default class ArticleController extends Controller {
  // 公开文章列表（支持分页、分类筛选、标题搜索）
  async index() {
    const { ctx } = this;
    const page = parseInt(ctx.query.page as string) || 1;
    const pageSize = parseInt(ctx.query.pageSize as string) || 10;
    const categoryId = ctx.query.categoryId ? parseInt(ctx.query.categoryId as string) : undefined;
    const keyword = ctx.query.keyword as string;  // 获取搜索关键词
    const result = await ctx.service.article.getPublishedList(page, pageSize, categoryId, keyword);
    ctx.body = { code: 200, msg: '获取成功', data: result };
  }

  // 全部文章列表（管理员用）
  async adminList() {
    const { ctx } = this;
    const page = parseInt(ctx.query.page as string) || 1;
    const pageSize = parseInt(ctx.query.pageSize as string) || 10;
    const result = await ctx.service.article.getAdminList(page, pageSize);
    ctx.body = { code: 200, msg: '获取成功', data: result };
  }

  // 单篇文章详情
  async show() {
    const { ctx } = this;
    const id = parseInt(ctx.params.id);
    try {
      const article = await ctx.service.article.getById(id);
      const isAuthor = ctx.currentUser && ctx.currentUser.id === article.user_id;
      const isAdmin = ctx.currentUser && ctx.currentUser.role === 'admin';
      if (article.status !== 'published' && !isAuthor && !isAdmin) {
        ctx.status = 403;
        ctx.body = { code: 403, msg: '无权查看此文章' };
        return;
      }
      ctx.body = { code: 200, msg: '获取成功', data: article };
    } catch (err: any) {
      ctx.status = 404;
      ctx.body = { code: 404, msg: err.message };
    }
  }

  // 创建文章
  async create() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '请先登录' };
      return;
    }
    const { title, content, category_id } = ctx.request.body;
    if (!title || !content || !category_id) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '标题、内容和分类不能为空' };
      return;
    }
    try {
      const article = await ctx.service.article.create(
        { title, content, category_id },
        ctx.currentUser.id,
        ctx.currentUser.role
      );
      ctx.body = { code: 200, msg: '发布成功', data: article };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 更新文章
  async update() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '请先登录' };
      return;
    }
    const id = parseInt(ctx.params.id);
    const { title, content, category_id, status } = ctx.request.body;
    try {
      const article = await ctx.service.article.update(
        id,
        { title, content, category_id, status },
        ctx.currentUser.id,
        ctx.currentUser.role
      );
      ctx.body = { code: 200, msg: '更新成功', data: article };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 删除文章
  async destroy() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '请先登录' };
      return;
    }
    const id = parseInt(ctx.params.id);
    try {
      await ctx.service.article.delete(id, ctx.currentUser.id, ctx.currentUser.role);
      ctx.body = { code: 200, msg: '删除成功' };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 审核通过
  async approve() {
    const { ctx } = this;
    if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
      ctx.status = 403;
      ctx.body = { code: 403, msg: '需要管理员权限' };
      return;
    }
    const id = parseInt(ctx.params.id);
    try {
      const article = await ctx.service.article.approve(id);
      ctx.body = { code: 200, msg: '审核通过', data: article };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 审核拒绝
  async reject() {
    const { ctx } = this;
    if (!ctx.currentUser || ctx.currentUser.role !== 'admin') {
      ctx.status = 403;
      ctx.body = { code: 403, msg: '需要管理员权限' };
      return;
    }
    const id = parseInt(ctx.params.id);
    try {
      const article = await ctx.service.article.reject(id);
      ctx.body = { code: 200, msg: '已拒绝', data: article };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }
}