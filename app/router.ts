import { Application } from 'egg';

export default (app: Application) => {
  const { router, controller, middleware } = app;
  const jwt = middleware.jwt();
  const adminAuth = middleware.adminAuth();

  // 用户认证
  router.post('/api/register', controller.auth.register);
  router.post('/api/login', controller.auth.login);
  router.get('/api/user', jwt, controller.auth.current);
  // 用户管理（管理员）
  router.get('/api/users', jwt, adminAuth, controller.auth.listUsers);
  router.put('/api/users/:id', jwt, adminAuth, controller.auth.updateUser);
  router.delete('/api/users/:id', jwt, adminAuth, controller.auth.deleteUser);

  // 分类管理
  router.get('/api/categories', controller.category.index);
  router.post('/api/categories', jwt, adminAuth, controller.category.create);
  router.put('/api/categories/:id', jwt, adminAuth, controller.category.update);
  router.delete('/api/categories/:id', jwt, adminAuth, controller.category.destroy);

  // 文章管理
  router.get('/api/articles', controller.article.index);                 // 公开文章列表
  router.get('/api/admin/articles', jwt, adminAuth, controller.article.adminList); // 全部文章列表
  router.get('/api/articles/:id', controller.article.show);              // 文章详情
  router.post('/api/articles', jwt, controller.article.create);          // 创建文章
  router.put('/api/articles/:id', jwt, controller.article.update);       // 更新文章
  router.delete('/api/articles/:id', jwt, controller.article.destroy);   // 删除文章
  router.put('/api/articles/:id/approve', jwt, adminAuth, controller.article.approve);  // 审核通过
  router.put('/api/articles/:id/reject', jwt, adminAuth, controller.article.reject);    // 审核拒绝

  // 评论管理
  router.get('/api/articles/:articleId/comments', controller.comment.index);
  router.post('/api/articles/:articleId/comments', jwt, controller.comment.create);
  router.delete('/api/comments/:id', jwt, controller.comment.destroy);
  router.get('/api/admin/comments/total', jwt, adminAuth, controller.comment.total);
};
