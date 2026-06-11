import { Application } from 'egg';

export default (app: Application) => {
  const { STRING, TEXT, INTEGER, DATE, ENUM } = app.Sequelize;

  const Article = app.model.define('Article', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: STRING(200), allowNull: false },
    content: { type: TEXT('long'), allowNull: false },
    category_id: { type: INTEGER, allowNull: false },
    user_id: { type: INTEGER, allowNull: false },
    status: { type: ENUM('pending', 'published', 'rejected'), defaultValue: 'pending' },
    created_at: DATE,
    updated_at: DATE,
  }, {
    tableName: 'articles',
    underscored: true,
    timestamps: true,
  });

  // @ts-ignore
  Article.associate = () => {
    app.model.Article.belongsTo(app.model.Category, { foreignKey: 'category_id', as: 'category' });
    app.model.Article.belongsTo(app.model.User, { foreignKey: 'user_id', as: 'user' });
    // app.model.Article.hasMany(app.model.Comment, { foreignKey: 'article_id', as: 'comments' });
  };

  return Article;
};