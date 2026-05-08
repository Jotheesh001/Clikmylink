import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import { Document } from "mongoose";

interface UserData {
  name: string;
  email: string;
  profilePicture?: string;
  apiKey?: string;
  createdAt: Date;
  lastLogin: Date;
}

interface UserResult {
  user: UserData;
  userType: 'manual' | 'google';
}

interface UserDocument extends Document, UserData {}

interface LeanUserDocument {
  _id: string;
  name: string;
  email: string;
  profilePicture?: string;
  createdAt: Date;
  lastLogin: Date;
  __v: number;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email) as UserResult | null;
    
    if (!userResult) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const user = userResult.user;
    const userData: UserData = {
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture,
      apiKey: user.apiKey,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin || new Date()
    };

    // Update last login time
    if (userResult.userType === 'manual') {
      await ManualUser.updateOne(
        { email: session.user.email },
        { $set: { lastLogin: new Date() } }
      );
    } else {
      await GoogleUser.updateOne(
        { email: session.user.email },
        { $set: { lastLogin: new Date() } }
      );
    }

    return NextResponse.json({
      name: userData.name,
      email: userData.email,
      avatar: userData.profilePicture,
      apiKey: userData.apiKey,
      createdAt: userData.createdAt,
      lastLogin: userData.lastLogin
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const data = await req.json();
    const { name } = data;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email) as UserResult | null;
    
    if (!userResult) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const { user, userType } = userResult;
    let updatedUser: UserData | null = null;

    const updateData = { 
      name,
      lastLogin: new Date()
    };

    if (userType === 'manual') {
      const result = (await ManualUser.findOneAndUpdate(
        { email: session.user.email },
        { $set: updateData },
        { 
          new: true,
          select: 'name email profilePicture createdAt lastLogin'
        }
      ).lean()) as unknown as LeanUserDocument;
      
      if (result) {
        updatedUser = {
          name: result.name,
          email: result.email,
          profilePicture: result.profilePicture,
          createdAt: result.createdAt,
          lastLogin: result.lastLogin
        };
      }
    } else {
      const result = (await GoogleUser.findOneAndUpdate(
        { email: session.user.email },
        { $set: updateData },
        { 
          new: true,
          select: 'name email profilePicture createdAt lastLogin'
        }
      ).lean()) as unknown as LeanUserDocument;
      
      if (result) {
        updatedUser = {
          name: result.name,
          email: result.email,
          profilePicture: result.profilePicture,
          createdAt: result.createdAt,
          lastLogin: result.lastLogin
        };
      }
    }

    if (!updatedUser) {
      return NextResponse.json(
        { error: "Failed to update user" },
        { status: 500 }
      );
    }

    // When updating user profile, update both ManualUser and GoogleUser
    await ManualUser.updateOne(
      { _id: (userResult.user as any)._id },
      { $set: updateData }
    );
    if ((userResult.user as any).googleId) {
      await GoogleUser.updateOne(
        { googleId: (userResult.user as any).googleId },
        { $set: updateData }
      );
    }

    return NextResponse.json({
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.profilePicture,
      createdAt: updatedUser.createdAt,
      lastLogin: updatedUser.lastLogin
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
} 