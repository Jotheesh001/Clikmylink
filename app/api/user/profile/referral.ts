import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { NextRequest, NextResponse } from "next/server";
import { ManualUser, GoogleUser } from "@/app/models/User";
import dbConnect from "@/lib/dbConnect";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.email) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { referrer } = await req.json();
  if (!referrer) {
    return NextResponse.json({ message: "Missing referrer code" }, { status: 400 });
  }

  await dbConnect();

  // Find the referrer user (manual or google)
  const refUser = await ManualUser.findOne({ referralCode: referrer }) || await GoogleUser.findOne({ referralCode: referrer });
  if (!refUser) {
    return NextResponse.json({ message: "Invalid referral code" }, { status: 400 });
  }

  // Find the current user (manual or google)
  const user = await ManualUser.findOne({ email: session.user.email }) || await GoogleUser.findOne({ email: session.user.email });
  if (!user) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  // Only set referredBy if not already set and not self-referral
  if (!user.referredBy && String(refUser._id) !== String(user._id)) {
    user.referredBy = referrer;
    await user.save();
    return NextResponse.json({ message: "Referral code applied" });
  } else if (String(refUser._id) === String(user._id)) {
    return NextResponse.json({ message: "Cannot refer yourself" }, { status: 400 });
  } else {
    return NextResponse.json({ message: "Referral already set" }, { status: 200 });
  }
} 