import { Service } from 'egg';

export default class CommentService extends Service {
  async getTotalCount() {
    const { ctx } = this;
    return await ctx.model.Comment.count();
  }

  // 获取文章评论列表（包含用户信息，处理封禁显示）
  async getCommentsByArticle(articleId: number) {
    const { ctx } = this;
    const comments = await ctx.model.Comment.findAll({
      where: { article_id: articleId },
      include: [
        { model: ctx.model.User, as: 'user', attributes: ['id', 'username', 'status'] }
      ],
      order: [['created_at', 'DESC']],
    });

    // 处理封禁用户：将 username 替换为“该用户已封禁”
    const list = comments.map((comment: any) => {
      const commentJson = comment.toJSON();
      if (commentJson.user && commentJson.user.status === 'banned') {
        commentJson.user.username = '该用户已封禁';
      }
      return commentJson;
    });
    return list;
  }

  // 发表评论
  async create(articleId: number, userId: number, content: string) {
    const { ctx } = this;
    // 检查文章是否存在且为已发布
    const article = await ctx.model.Article.findByPk(articleId);
    if (!article || article.status !== 'published') {
      throw new Error('文章不存在或未发布，无法评论');
    }
    const comment = await ctx.model.Comment.create({
      article_id: articleId,
      user_id: userId,
      content,
    });
    return comment;
  }

  // 删除评论（权限由 controller 校验）
  async delete(commentId: number, userId: number, isAdmin: boolean) {
    const { ctx } = this;
    const comment = await ctx.model.Comment.findByPk(commentId);
    if (!comment) throw new Error('评论不存在');
    if (!isAdmin && comment.user_id !== userId) {
      throw new Error('无权删除此评论');
    }
    await comment.destroy();
    return true;
  }
}