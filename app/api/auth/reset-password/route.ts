import { NextRequest, NextResponse } from "next/server";
import { AppError, handleError } from "@/lib/error-handler";
import connectToDatabase from "@/lib/mongodb";
import { ManualUser } from "@/app/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { email, newPassword } = await req.json();

    if (!email || !newPassword) {
      throw new AppError("Email and new password are required", 400);
    }

    // Connect to database
    try {
      await connectToDatabase();
      console.log("Database connection successful");
    } catch (error) {
      console.error("Database connection error:", error);
      throw new AppError("Database connection failed", 500);
    }

    // Find user and update password
    try {
      const user = await ManualUser.findOne({ email });
      if (!user) {
        throw new AppError("User not found", 404);
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update user's password
      user.password = hashedPassword;
      await user.save();

      console.log("Password reset successful for email:", email);

      return NextResponse.json(
        { message: "Password reset successful" },
        { status: 200 }
      );
    } catch (error) {
      console.error("Password reset error:", error);
      throw new AppError("Error resetting password", 500);
    }
  } catch (error) {
    return handleError(error);
  }
} 