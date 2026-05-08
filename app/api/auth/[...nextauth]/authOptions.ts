import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { getAuthDb } from "@/lib/mongodb-utils";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import bcrypt from "bcryptjs";
import { sendVerificationEmail, sendMail } from "@/lib/email";
import crypto from "crypto";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import { loginNotificationTemplate } from '@/components/email/templates/supportTicketTemplates';
import Notification from '@/models/Notification';
import type { UserSession } from "@/app/types/next-auth";
import { cookies } from "next/headers";

// Add type declarations at the top of the file

declare module "next-auth" {
  interface User {
    id: string;
    name: string;
    email: string;
    image?: string;
    role: string;
    isVerified: boolean;
    referralCode: string;
    userType: 'manual' | 'google';
  }

  interface Session {
    user: UserSession;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    name: string;
    email: string;
    picture?: string;
    role: string;
    isVerified: boolean;
    referralCode: string;
    userType: 'manual' | 'google';
  }
}

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "select_account"
        }
      }
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.log("Missing credentials");
          return null;
        }

        try {
          const normalizedEmail = credentials.email.toLowerCase();
          console.log("Attempting login for:", normalizedEmail);

          const userResult = await findUserByEmail(normalizedEmail);
          
          if (!userResult || userResult.userType !== 'manual') {
            console.log("User not found or not a manual user:", normalizedEmail);
            return null;
          }

          const user = userResult.user;

          if (!user.isEmailVerified) {
            console.log("User not verified:", normalizedEmail);
            throw new Error("Please verify your email before logging in");
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            console.log("Invalid password for:", normalizedEmail);
            return null;
          }

          // Send login email and notification (manual login)
          try {
            await sendMail({
              to: user.email,
              subject: '🔓 Login Successful — ClickMyLink',
              html: loginNotificationTemplate({
                username: user.name,
                loginTime: new Date().toLocaleString(),
              }),
            });
          } catch (e) { console.error('Failed to send login email:', e); }

          try {
            await Notification.create({
              userId: user.id, // Use string user ID for consistency
              type: 'login',
              title: 'Login Successful',
              message: `You logged in at ${new Date().toLocaleString()}.`,
              data: {},
            });
          } catch (e) { console.error('Failed to create login notification:', e); }

          console.log("Login successful for:", normalizedEmail);
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            isVerified: user.isEmailVerified,
            referralCode: user.referralCode,
            userType: 'manual'
          };
        } catch (error) {
          console.error("Auth error:", error);
          throw error;
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google" && profile) {
        try {
          const normalizedEmail = user.email!.toLowerCase();
          
          // Check if user exists in either collection
          const existingUser = await findUserByEmail(normalizedEmail);
          
          // Extract referral code from cookie
          let referrer = undefined;
          try {
            const cookieStore = await cookies();
            referrer = cookieStore.get("referrer")?.value;
            console.log("Referral code from cookie:", referrer);
          } catch (e) { console.error("Error reading referrer cookie:", e); }

          if (!existingUser) {
            // Generate unique referral code
            let referralCode = '';
            let isUnique = false;
            
            while (!isUnique) {
              referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
              const existingCode = await GoogleUser.findOne({ referralCode });
              if (!existingCode) {
                isUnique = true;
              }
            }

            // Create new Google user, save referredBy if present
            console.log("Creating Google user with referredBy:", referrer);
            await GoogleUser.create({
              email: normalizedEmail,
              name: user.name,
              image: user.image,
              googleId: profile.sub,
              isEmailVerified: true, // Google users are pre-verified
              referralCode,
              referredBy: referrer || undefined,
              role: "user",
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }

          // After user is found or created, send login email and notification (Google login)
          try {
            await sendMail({
              to: user.email,
              subject: '🔓 Login Successful — ClickMyLink',
              html: loginNotificationTemplate({
                username: user.name,
                loginTime: new Date().toLocaleString(),
              }),
            });
          } catch (e) { console.error('Failed to send login email (Google):', e); }

          try {
            await Notification.create({
              userId: user.id, // Use string user ID for consistency
              type: 'login',
              title: 'Login Successful',
              message: `You logged in at ${new Date().toLocaleString()}.`,
              data: {},
            });
          } catch (e) { console.error('Failed to create login notification (Google):', e); }

          return true;
        } catch (error) {
          console.error("Google sign-in error:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
        token.role = user.role;
        token.isVerified = user.isVerified;
        token.referralCode = user.referralCode;
        token.userType = user.userType;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          id: token.id,
          name: token.name,
          email: token.email,
          image: token.picture,
          role: token.role,
          isVerified: token.isVerified,
          referralCode: token.referralCode,
          userType: token.userType
        };
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
    verifyRequest: "/verify-notice",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production"
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
}; 