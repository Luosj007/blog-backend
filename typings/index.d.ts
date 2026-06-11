import 'egg';

declare module 'egg' {
  interface CurrentUser {
    id: number;
    username: string;
    email: string;
    role: 'user' | 'admin';
  }

  interface Context {
    currentUser?: CurrentUser;
  }
}
