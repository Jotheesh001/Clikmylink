import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { getAuthDb, getPaymentsDb } from "@/lib/mongodb-utils";
import crypto from "crypto";
import { sendVerificationEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  // Ensure the request is POST
  if (req.method !== "POST") {
    return new NextResponse(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Allow": "POST"
        }
      }
    );
  }

  try {
    // Parse request body
    const body = await req.json();
    console.log("Registration request body:", { ...body, password: "[REDACTED]" });

    const { name, email, password } = body;

    // Validate input
    if (!name || !email || !password) {
      console.log("Missing required fields:", { name: !!name, email: !!email, password: !!password });
      return new NextResponse(
        JSON.stringify({ error: "Missing required fields" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    try {
      const db = await getAuthDb();
      console.log("Connected to auth database");

      // Check if user already exists
      const existingUser = await db.collection("users").findOne({ email });
      if (existingUser) {
        console.log("User already exists:", email);
        return new NextResponse(
          JSON.stringify({ error: "User with this email already exists" }),
          {
            status: 409,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      // Hash password
      const hashedPassword = await hash(password, 10);
      console.log("Password hashed successfully");

      // Generate verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
      console.log("Verification token generated");

      // Create new user
      const result = await db.collection("users").insertOne({
        name,
        email,
        password: hashedPassword,
        createdAt: new Date(),
        provider: "credentials",
        role: "user",
        isVerified: false,
      });
      console.log("User created successfully:", result.insertedId);

      // Store verification token
      await db.collection("verification_tokens").insertOne({
        userId: result.insertedId,
        token: verificationToken,
        email,
        expires: tokenExpiry,
      });
      console.log("Verification token stored");

      // Send verification email
      try {
        await sendVerificationEmail(email, verificationToken);
        console.log("Verification email sent successfully");
      } catch (emailError) {
        console.error("Error sending verification email:", emailError);
        // Continue with registration even if email fails
      }

      // Initialize earnings record
      try {
        const paymentsDb = await getPaymentsDb();
        await paymentsDb.collection("earnings").insertOne({
          userId: result.insertedId,
          totalEarned: 0,
          pendingPayout: 0,
          totalPaid: 0,
          createdAt: new Date(),
        });
        console.log("Earnings record initialized");
      } catch (earningsError) {
        console.error("Error initializing earnings record:", earningsError);
        // Continue with registration even if earnings initialization fails
      }

      return new NextResponse(
        JSON.stringify({
          message: "User registered successfully. Please check your email to verify your account.",
          success: true
        }),
        {
          status: 201,
          headers: { "Content-Type": "application/json" }
        }
      );
    } catch (dbError) {
      console.error("Database error:", dbError);
      return new NextResponse(
        JSON.stringify({ error: "Database error occurred" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" }
        }
      );
    }
  } catch (error) {
    console.error("Registration error:", error);
    return new NextResponse(
      JSON.stringify({
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error"
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }
}