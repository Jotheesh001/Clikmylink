import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { compare } from "bcryptjs";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { newEmail, password, verificationCode } = await req.json();

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        password: true,
        emailVerificationCode: true,
        emailVerificationExpires: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // If verification code is provided, verify and update email
    if (verificationCode) {
      if (!user.emailVerificationCode || !user.emailVerificationExpires) {
        return NextResponse.json(
          { error: "No verification code found" },
          { status: 400 }
        );
      }

      if (user.emailVerificationCode !== verificationCode) {
        return NextResponse.json(
          { error: "Invalid verification code" },
          { status: 400 }
        );
      }

      if (new Date() > user.emailVerificationExpires) {
        return NextResponse.json(
          { error: "Verification code has expired" },
          { status: 400 }
        );
      }

      // Update email
      await prisma.user.update({
        where: { email: session.user.email },
        data: {
          email: newEmail,
          emailVerificationCode: null,
          emailVerificationExpires: null
        }
      });

      return NextResponse.json({
        message: "Email updated successfully"
      });
    }

    // If no verification code, verify password and send verification email
    const isPasswordValid = await compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    // Check if email is already taken
    const existingUser = await prisma.user.findUnique({
      where: { email: newEmail }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email is already taken" },
        { status: 400 }
      );
    }

    // Generate verification code
    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Save verification code
    await prisma.user.update({
      where: { email: session.user.email },
      data: {
        emailVerificationCode: generatedCode,
        emailVerificationExpires: expires
      }
    });

    // Send verification email
    await sendVerificationEmail(newEmail, generatedCode);

    return NextResponse.json({
      message: "Verification code sent successfully"
    });
  } catch (error) {
    console.error("Error updating email:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 