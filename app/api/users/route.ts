import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import { ManualUser } from "@/app/models/User";

export async function GET() {
  await dbConnect();
  const users = await ManualUser.find({}).lean();
  return NextResponse.json({ users });
} 