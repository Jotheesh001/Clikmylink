import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const db = await getDb();
    const usersCollection = db.collection("users");
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      isVerified: user.isVerified || false,
      message: user.isVerified ? "User is verified" : "User is not verified"
    });
  } catch (error) {
    console.error("Error checking verification status:", error);
    return NextResponse.json(
      { message: "Failed to check verification status" },
      { status: 500 }
    );
  }
} 