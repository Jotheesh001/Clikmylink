import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    console.log("Verification attempt with token:", token);

    if (!token) {
      console.log("No token provided");
      return NextResponse.json(
        { status: "error", message: "Verification token missing" },
        { status: 400 }
      );
    }

    const db = await getDb();
    console.log("Connected to database");

    const usersCollection = db.collection("users");

    // First check if user exists with this token
    console.log("Checking if user exists with token...");
    const user = await usersCollection.findOne({ verificationToken: token });

    if (!user) {
      console.log("No user found with token:", token);
      return NextResponse.json(
        {
          status: "error",
          message: "Verification link is invalid or already used."
        },
        { status: 404 }
      );
    }

    // If user is found, log the details
    console.log("User found by token:", {
      email: user.email,
      isVerified: user.isVerified,
      expiresAt: user.expiresAt ? new Date(user.expiresAt).toISOString() : "Missing"
    });

    // Check if user is already verified
    if (user.isVerified) {
      console.log("User already verified:", user.email);
      return NextResponse.json(
        {
          status: "success",
          message: "Your email is already verified. You can now log in.",
          alreadyVerified: true
        },
        { status: 200 }
      );
    }

    // Check token expiry
    if (!user.expiresAt) {
      console.log("No expiry date found for token");
      return NextResponse.json(
        {
          status: "error",
          message: "Invalid verification token (missing expiry)."
        },
        { status: 400 }
      );
    }

    const tokenExpiry = new Date(user.expiresAt);
    const now = new Date();
    console.log("Token expiry check:", {
      tokenExpiry: tokenExpiry.toISOString(),
      now: now.toISOString(),
      isExpired: tokenExpiry < now,
      timeDifference: tokenExpiry.getTime() - now.getTime()
    });

    if (tokenExpiry < now) {
      console.log("Token expired in user document");
      // Only remove the token if it's expired
      await usersCollection.updateOne(
        { _id: user._id },
        { $unset: { verificationToken: "", expiresAt: "" } }
      );
      return NextResponse.json(
        {
          status: "error",
          message: "Verification token has expired. Please request a new verification email."
        },
        { status: 410 }
      );
    }

    // If we get here, the token is valid and not expired
    console.log("Updating user verification status...");
    const updateResult = await usersCollection.updateOne(
      { _id: user._id },
      {
        $set: {
          isVerified: true,
          updatedAt: new Date(),
        }
      }
    );
    console.log("User verification update result:", updateResult);

    if (updateResult.modifiedCount === 1) {
      // Only after successful verification, remove the token
      console.log("Removing verification token...");
      await usersCollection.updateOne(
        { _id: user._id },
        { $unset: { verificationToken: "", expiresAt: "" } }
      );
      console.log("User verified successfully:", user.email);
      return NextResponse.json(
        {
          status: "success",
          message: "Email verified successfully"
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        {
          status: "error",
          message: "Failed to verify user. Please try again."
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error verifying email:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "Internal server error"
      },
      { status: 500 }
    );
  }
} 