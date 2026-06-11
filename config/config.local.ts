import { EggAppConfig, PowerPartial } from 'egg';

export default () => {
  const config: PowerPartial<EggAppConfig> = {};

  config.cors = {
    origin: '*',
    allowMethods: 'GET,HEAD,PUT,POST,DELETE,PATCH',
    credentials: false,
  };

  config.security = {
    csrf: { enable: false },
    domainWhiteList: ['*'],
  };

  return config;
};