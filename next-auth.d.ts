import 'next-auth';

declare module 'next-auth' {
  interface User {
    balance: number;
    createdAt: Date;
  }
} 