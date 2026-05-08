import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    
    if (!userResult) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const { user, userType } = userResult;

    // Generate new API key
    const newApiKey = `sk_live_${crypto.randomBytes(32).toString('hex')}`;

    // Update user with new API key
    if (userType === 'manual') {
      await ManualUser.updateOne(
        { email: session.user.email },
        { 
          $set: { 
            apiKey: newApiKey,
            updatedAt: new Date()
          } 
        }
      );
    } else {
      await GoogleUser.updateOne(
        { email: session.user.email },
        { 
          $set: { 
            apiKey: newApiKey,
            updatedAt: new Date()
          } 
        }
      );
    }

    return NextResponse.json({
      success: true,
      apiKey: newApiKey,
      message: "API key regenerated successfully"
    });
  } catch (error) {
    console.error("Error regenerating API key:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 