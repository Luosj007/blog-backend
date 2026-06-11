import { EggAppConfig, EggAppInfo, PowerPartial } from 'egg';
import * as path from 'path';

require('dotenv').config({ path: path.join(__dirname, '../.env') });

export default (appInfo: EggAppInfo) => {
  const config = {} as PowerPartial<EggAppConfig>;

  config.keys = appInfo.name + '_blog_secret_123456';

  config.cors = {
    origin: process.env.FRONTEND_DOMAIN || '*',
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH',
  };

  config.security = {
    csrf: { enable: false },
    domainWhiteList: [process.env.FRONTEND_DOMAIN || '*'],
  };

  config.bodyParser = {
    jsonLimit: '1mb',
  };

  config.sequelize = {
    dialect: 'mysql',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306'),
    database: process.env.DB_NAME || 'blog_db',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    timezone: '+08:00',
    logging: false,
    define: {
      underscored: true,
    },
  };

  config.jwt = {
    secret: process.env.JWT_SECRET,
  };

  return config;
};