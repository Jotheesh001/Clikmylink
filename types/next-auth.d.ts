import type { UserSession } from "../app/types/next-auth";
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: UserSession;
  }
  
  interface User {
    id: string;
    name: string;
    email: string;
    image?: string;
    role: string;
    balance?: number;
    createdAt?: Date;
    isVerified: boolean;
    referralCode: string;
    userType: 'manual' | 'google';
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
  }
}