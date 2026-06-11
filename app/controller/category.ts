import { Controller } from 'egg';

export default class CategoryController extends Controller {
  async index() {
    const { ctx } = this;
    const categories = await ctx.service.category.list();
    ctx.body = { code: 200, msg: '获取成功', data: categories };
  }

  async create() {
    const { ctx } = this;
    const { name, sort_order = 0 } = ctx.request.body;
    if (!name) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: '分类名称不能为空' };
      return;
    }
    try {
      const category = await ctx.service.category.create(name, sort_order);
      ctx.body = { code: 200, msg: '创建成功', data: category };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  async update() {
    const { ctx } = this;
    const id = parseInt(ctx.params.id);
    const { name, sort_order } = ctx.request.body;
    try {
      const category = await ctx.service.category.update(id, { name, sort_order });
      ctx.body = { code: 200, msg: '更新成功', data: category };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }

  async destroy() {
    const { ctx } = this;
    const id = parseInt(ctx.params.id);
    try {
      await ctx.service.category.delete(id);
      ctx.body = { code: 200, msg: '删除成功' };
    } catch (err: any) {
      ctx.status = 400;
      ctx.body = { code: 400, msg: err.message };
    }
  }
}