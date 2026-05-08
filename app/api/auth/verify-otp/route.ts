import { NextRequest, NextResponse } from "next/server";
import { AppError, handleError } from "@/lib/error-handler";
import connectToDatabase from "@/lib/mongodb";
import { ResetOTP } from "@/models/ResetOTP";

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      throw new AppError("Email and OTP are required", 400);
    }

    // Connect to database
    try {
      await connectToDatabase();
      console.log("Database connection successful");
    } catch (error) {
      console.error("Database connection error:", error);
      throw new AppError("Database connection failed", 500);
    }

    // Find and validate OTP
    try {
      const otpRecord = await ResetOTP.findOne({
        email,
        otp,
        expires: { $gt: new Date() }
      });

      if (!otpRecord) {
        throw new AppError("Invalid or expired OTP", 400);
      }

      // Delete the used OTP
      await ResetOTP.deleteOne({ _id: otpRecord._id });
      console.log("OTP verified and deleted for email:", email);

      return NextResponse.json(
        { message: "OTP verified successfully" },
        { status: 200 }
      );
    } catch (error) {
      console.error("OTP verification error:", error);
      throw new AppError("Error verifying OTP", 500);
    }
  } catch (error) {
    return handleError(error);
  }
} 