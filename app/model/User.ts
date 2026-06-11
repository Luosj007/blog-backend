import { Application } from 'egg';

export default (app: Application) => {
  const { STRING, INTEGER, ENUM } = app.Sequelize;

  const User = app.model.define('User', {
    id: {
      type: INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: STRING(50),
      allowNull: false,
      unique: true,
    },
    password: {
      type: STRING(100),
      allowNull: false,
    },
    email: {
      type: STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    role: {
      type: ENUM('user', 'admin'),
      allowNull: false,
      defaultValue: 'user',
    },
    status: {
      type: ENUM('active', 'banned'),
      allowNull: false,
      defaultValue: 'active',
    },
  }, {
    tableName: 'users',
    underscored: true,
    timestamps: true,
  });

  // @ts-ignore
  User.associate = () => {
    app.model.User.hasMany(app.model.Article, { foreignKey: 'user_id', as: 'articles' });
    // app.model.User.hasMany(app.model.Comment, { foreignKey: 'user_id', as: 'comments' });
  };
  return User;
};
