import { Controller } from 'egg';

export default class CommentController extends Controller {
  // 获取全站评论总数（管理员用）
  async total() {
    const { ctx } = this;
    const count = await ctx.service.comment.getTotalCount();
    ctx.body = { code: 200, msg: '获取成功', data: { total: count } };
  }

  // 获取文章下的所有评论
  async index() {
    const { ctx } = this;
    const articleId = parseInt(ctx.params.articleId);
    if (isNaN(articleId)) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '无效的文章ID' };
      return;
    }
    const comments = await ctx.service.comment.getCommentsByArticle(articleId);
    ctx.body = { code: 200, msg: '获取成功', data: comments };
  }

  // 新增评论
  async create() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '请先登录' };
      return;
    }
    const articleId = parseInt(ctx.params.articleId);
    const { content } = ctx.request.body;
    if (!content || content.trim() === '') {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '评论内容不能为空' };
      return;
    }
    try {
      const comment = await ctx.service.comment.create(articleId, ctx.currentUser.id, content.trim());
      ctx.body = { code: 200, msg: '评论成功', data: comment };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  // 删除评论
  async destroy() {
    const { ctx } = this;
    if (!ctx.currentUser) {
      ctx.status = 401;
      ctx.body = { code: 401, msg: '请先登录' };
      return;
    }
    const commentId = parseInt(ctx.params.id);
    if (isNaN(commentId)) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '无效的评论ID' };
      return;
    }
    const isAdmin = ctx.currentUser.role === 'admin';
    try {
      await ctx.service.comment.delete(commentId, ctx.currentUser.id, isAdmin);
      ctx.body = { code: 200, msg: '删除成功' };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }
}