import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { ManualUser } from "@/app/models/User";
import { ResetOTP } from "@/models/ResetOTP";
import { AppError, handleError } from "@/lib/error-handler";
import { sendResetEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      throw new AppError("Email is required", 400);
    }

    // Connect to database
    try {
      await connectToDatabase();
      console.log("Database connection successful");
    } catch (error) {
      console.error("Database connection error:", error);
      throw new AppError("Database connection failed", 500);
    }

    // Check if user exists
    try {
      const user = await ManualUser.findOne({ email });
      if (!user) {
        throw new AppError("User not found", 404);
      }

      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save OTP
      await ResetOTP.create({
        email,
        otp,
        expires
      });

      // Send reset email
      await sendResetEmail(email, otp);

      console.log("Reset OTP sent to email:", email);

      return NextResponse.json(
        { message: "Reset OTP sent successfully" },
        { status: 200 }
      );
    } catch (error) {
      console.error("Error sending reset OTP:", error);
      throw new AppError("Error sending reset OTP", 500);
    }
  } catch (error) {
    return handleError(error);
  }
} 