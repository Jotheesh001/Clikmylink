import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser } from "@/app/models/User";

export async function GET(req: Request) {
  try {
    await dbConnect();

    // Fetch users from both collections
    const [manualUsers, googleUsers] = await Promise.all([
      ManualUser.find({}).select("-password").lean(),
      GoogleUser.find({}).lean()
    ]);

    console.log('ADMIN USERS API: manualUsers:', manualUsers.length, 'googleUsers:', googleUsers.length);

    // Combine and format the users
    const users = [
      ...manualUsers.map(user => ({
        ...user,
        provider: 'manual'
      })),
      ...googleUsers.map(user => ({
        ...user,
        provider: 'google'
      }))
    ];

    // Sort users by creation date, newest first
    users.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    console.log('ADMIN USERS API: total users:', users.length);

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
} 