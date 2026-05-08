import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Link from "@/app/models/Link";

export async function GET() {
  try {
    await dbConnect();
    const totalLinks = await Link.countDocuments({});
    return NextResponse.json({ totalLinks });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch total links" }, { status: 500 });
  }
} 