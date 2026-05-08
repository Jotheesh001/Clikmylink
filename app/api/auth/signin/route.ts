import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { sign } from "jsonwebtoken";
import { cookies } from "next/headers";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser } from "@/app/models/User";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Find user in both collections
    const manualUser = await ManualUser.findOne({ email });
    const googleUser = await GoogleUser.findOne({ email });

    // If user exists in GoogleUser collection, they should use Google sign-in
    if (googleUser) {
      return NextResponse.json(
        { error: "This email is associated with a Google account. Please use Google sign-in." },
        { status: 401 }
      );
    }

    // Check ManualUser collection
    if (!manualUser) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check if user is verified
    if (!manualUser.isEmailVerified) {
      return NextResponse.json(
        { error: "Please verify your email before signing in" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await compare(password, manualUser.password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Update last login
    manualUser.lastLogin = new Date();
    await manualUser.save();

    // Generate JWT token
    const token = sign(
      {
        id: manualUser._id,
        email: manualUser.email,
        name: manualUser.name,
        role: manualUser.role,
        userType: 'manual'
      },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    // Create response with user data
    const response = NextResponse.json({
      user: {
        id: manualUser._id,
        email: manualUser.email,
        name: manualUser.name,
        role: manualUser.role,
        userType: 'manual'
      },
    });

    // Set cookie in the response
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Sign in error:", error);
    return NextResponse.json(
      { error: "An error occurred during sign in" },
      { status: 500 }
    );
  }
} 