import { EggAppConfig, PowerPartial } from 'egg';

export default () => {
  const config: PowerPartial<EggAppConfig> = {};

  const frontendDomain = process.env.FRONTEND_DOMAIN || 'http://localhost:5173';

  config.cors = {
    origin: frontendDomain,
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH',
    credentials: false,
  };

  config.security = {
    csrf: { enable: false },
    domainWhiteList: [frontendDomain],
  };

  return config;
};