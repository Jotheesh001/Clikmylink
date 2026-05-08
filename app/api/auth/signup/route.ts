import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser } from "@/app/models/User";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  // Log environment variable (remove in production)
  console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI);

  try {
    const { name, email, password, referrer } = await req.json();

    // Validate input
    if (!name || !email || !password) {
      console.log("Signup: Missing required fields:", { name: !!name, email: !!email, password: !!password });
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Convert email to lowercase
    const normalizedEmail = email.toLowerCase();
    console.log("Signup: Normalized email:", normalizedEmail);

    try {
      // Check if user already exists
      const existingUser = await ManualUser.findOne({ email: normalizedEmail });

      if (existingUser) {
        console.log("Signup: User already exists:", normalizedEmail);
        return NextResponse.json(
          { message: "User already exists" },
          { status: 409 }
        );
      }

      // Hash password
      console.log("Signup: Hashing password...");
      const hashedPassword = await hash(password, 12);
      console.log("Signup: Password hashed successfully");

      // Generate verification token
      console.log("Signup: Generating verification token...");
      const verificationToken = randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // Token expires in 24 hours
      console.log("Signup: Verification token generated:", {
        token: verificationToken,
        expiresAt: expiresAt.toISOString()
      });

      // Generate unique referral code
      let isUnique = false;
      let referralCode = '';
      while (!isUnique) {
        referralCode = randomBytes(4).toString('hex').toUpperCase();
        const existingCode = await ManualUser.findOne({ referralCode });
        if (!existingCode) {
          isUnique = true;
        }
      }

      // Validate referrer (if provided)
      let referredBy = undefined;
      if (referrer) {
        // Only check if the code exists, but store the code itself
        const refUser = await ManualUser.findOne({ referralCode: referrer }) || await GoogleUser.findOne({ referralCode: referrer });
        if (refUser) {
          referredBy = referrer; // Store the code, not the user ID
        } else {
          console.log("Signup: Invalid referrer code provided:", referrer);
        }
      }

      // Create new user
      console.log("Signup: Creating new user...");
      const newUser = await ManualUser.create({
        name,
        email: normalizedEmail,
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date(),
        isEmailVerified: false,
        verificationToken,
        expiresAt,
        referralCode,
        role: "user",
        ...(referredBy ? { referredBy } : {}),
      });

      console.log("Signup: User created successfully:", {
        userId: newUser._id,
        email: normalizedEmail,
        verificationToken: verificationToken,
        expiresAt: expiresAt.toISOString()
      });

      // Send verification email
      try {
        console.log("Signup: Sending verification email...");
        await sendVerificationEmail(normalizedEmail, verificationToken);
        console.log("Signup: Verification email sent successfully");
      } catch (emailError: any) {
        console.error("Signup: Error sending verification email:", {
          error: emailError?.message,
          stack: emailError?.stack,
          code: emailError?.code,
        });
        // Continue with registration even if email fails
      }

      // Return success response with redirect to verify-notice page
      return NextResponse.json(
        { 
          message: "Registration successful! Please check your email to verify your account.",
          success: true,
          redirectTo: "/verify-notice"
        },
        { status: 200 }
      );
    } catch (error: any) {
      console.error("Signup: Database error during signup:", {
        error: error?.message,
        stack: error?.stack,
        code: error?.code,
        name: error?.name,
      });

      // Handle specific MongoDB errors
      if (error?.name === 'MongoNetworkError') {
        return NextResponse.json(
          { 
            message: "Database connection error. Please check your network connection and MongoDB Atlas IP whitelist.",
            error: error?.message
          },
          { status: 500 }
        );
      }

      if (error?.name === 'MongoServerError' && error?.code === 18) {
        return NextResponse.json(
          { 
            message: "Authentication failed. Please check your MongoDB credentials.",
            error: error?.message
          },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { 
          message: "Database error occurred during signup",
          error: error?.message || "Unknown database error"
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Signup: Registration error:", error);
    return NextResponse.json(
      { message: "An error occurred during registration" },
      { status: 500 }
    );
  }
} 