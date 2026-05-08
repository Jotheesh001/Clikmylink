import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ManualUser } from "@/app/models/User";
import dbConnect from "@/lib/dbConnect";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
      return NextResponse.redirect(new URL('/login?error=InvalidToken', request.url));
  }

    await dbConnect();

    // Find user with the verification token
    const user = await ManualUser.findOne({
      verificationToken: token,
      expiresAt: { $gt: new Date() }
    });

    if (!user) {
      return NextResponse.redirect(new URL('/login?error=InvalidToken', request.url));
    }

    // Check if already verified
    if (user.isEmailVerified) {
      return NextResponse.redirect(new URL('/login?message=EmailAlreadyVerified', request.url));
    }

    // Update user verification status
    user.isEmailVerified = true;
    user.verificationToken = undefined;
    user.expiresAt = undefined;
    await user.save();

    // Redirect to login page with success message
    return NextResponse.redirect(new URL('/login?verified=true', request.url));
  } catch (error) {
    console.error("Email verification error:", error);
    return NextResponse.redirect(new URL('/login?error=VerificationFailed', request.url));
  }
}
