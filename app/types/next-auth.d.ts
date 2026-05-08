import NextAuth from "next-auth";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  isVerified: boolean;
  referralCode: string;
  userType: 'manual' | 'google';
}

declare module "next-auth" {
  interface Session {
    user: UserSession;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    isVerified: boolean;
    referralCode: string;
    userType: 'manual' | 'google';
  }
} 