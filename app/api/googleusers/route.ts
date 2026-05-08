import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import { GoogleUser } from "@/app/models/User";

export async function GET() {
  await dbConnect();
  const users = await GoogleUser.find({}).lean();
  return NextResponse.json({ users });
} 