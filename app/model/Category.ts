import { Application } from 'egg';

export default (app: Application) => {
  const { STRING, INTEGER, DATE } = app.Sequelize;

  const Category = app.model.define('Category', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: STRING(50), allowNull: false, comment: '分类名称' },
    sort_order: { type: INTEGER, defaultValue: 0, comment: '排序' },
    created_at: DATE,
    updated_at: DATE,
  }, {
    tableName: 'categories',
    underscored: true,
    timestamps: true,
  });

  return Category;
};