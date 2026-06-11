import { Application } from 'egg';
import bcrypt from 'bcryptjs';

export default (app: Application) => {
  app.beforeStart(async () => {
    await app.model.sync();

    const count = await app.model.User.count();
    if (count === 0) {
      await app.model.User.create({
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        email: 'admin@example.com',
        role: 'admin',
        status: 1,
      });
    }
  });
};
