import { Application } from 'egg';

export default (app: Application) => {
  const { INTEGER, TEXT, DATE } = app.Sequelize;

  const Comment = app.model.define('Comment', {
    id: { type: INTEGER, primaryKey: true, autoIncrement: true },
    article_id: { type: INTEGER, allowNull: false },
    user_id: { type: INTEGER, allowNull: false },
    content: { type: TEXT, allowNull: false },
    created_at: DATE,
    updated_at: DATE,
  }, {
    tableName: 'comments',
    underscored: true,
    timestamps: true,
  });

  // @ts-ignore
  Comment.associate = () => {
    Comment.belongsTo(app.model.Article, { foreignKey: 'article_id', as: 'article' });
    Comment.belongsTo(app.model.User, { foreignKey: 'user_id', as: 'user' });
  };

  return Comment;
};