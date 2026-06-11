import { Service } from 'egg';

export default class CategoryService extends Service {
  async list() {
    const { ctx } = this;
    const categories = await ctx.model.Category.findAll({
      order: [['sort_order', 'ASC'], ['id', 'ASC']],
    });
    return categories;
  }

  async create(name: string, sortOrder: number = 0) {
    const { ctx } = this;
    const category = await ctx.model.Category.create({ name, sort_order: sortOrder });
    return category;
  }

  async update(id: number, data: { name?: string; sort_order?: number }) {
    const { ctx } = this;
    const category = await ctx.model.Category.findByPk(id);
    if (!category) throw new Error('分类不存在');
    if (data.name !== undefined) category.name = data.name;
    if (data.sort_order !== undefined) category.sort_order = data.sort_order;
    await category.save();
    return category;
  }

  async delete(id: number) {
    const { ctx } = this;
    const category = await ctx.model.Category.findByPk(id);
    if (!category) throw new Error('分类不存在');
    // 检查是否有文章使用该分类
    const articleCount = await ctx.model.Article.count({ where: { category_id: id } });
    if (articleCount > 0) {
      throw new Error(`该分类下有 ${articleCount} 篇文章，请先删除或移动文章后再删除分类`);
    }
    await category.destroy();
    return true;
  }
}