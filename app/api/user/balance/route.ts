import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import mongoose from 'mongoose';
import Link from "@/app/models/Link";
import { authenticateApiKey } from "@/app/api/utils/syncUserEarningsWithLinks";

export async function GET(req: Request) {
  try {
    // Try session first
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      await dbConnect();
      const id = session.user.id;
      if (mongoose.Types.ObjectId.isValid(id)) {
        user = await ManualUser.findById(id) || await GoogleUser.findById(id);
      } else {
        user = await GoogleUser.findOne({ googleId: id }) || await ManualUser.findOne({ _id: id });
      }
    }
    // If not found, try API key
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized: Session or API key missing" }, { status: 401 });
    }

    console.log("GET /api/user/balance - session.user.id:", session?.user?.id);
    console.log("GET /api/user/balance - isValid ObjectId:", mongoose.Types.ObjectId.isValid(session?.user?.id || ''));
    console.log("GET /api/user/balance - session.user.email:", session?.user?.email);

    const CPM_RATE = 6; // $6 per 1000 views
    const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

    // Calculate real-time earnings from all links
    const links = await Link.find({ userId: user._id.toString() }, { clicks: 1 });
    const totalEarnings = links.reduce((sum: number, l: any) => sum + (l.clicks || 0), 0) * EARNING_PER_CLICK;

    // Calculate total withdrawn
    const Withdrawal = require('@/app/models/Withdrawal').default;
    const withdrawals = await Withdrawal.find({ userId: user._id.toString(), status: { $in: ["pending", "processing", "completed"] } });
    const totalWithdrawn = withdrawals.reduce((sum: number, w: any) => sum + (w.amount || 0), 0);

    const realTimeBalance = totalEarnings - totalWithdrawn;

    return NextResponse.json({ balance: realTimeBalance });
  } catch (error: any) {
    console.error("Get balance error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized: Session or User ID missing" }, { status: 401 });
    }
    
    await dbConnect();
    
    const body = await req.json();
    const updateData: { balance?: number; earnings?: number } = {};

    if (typeof body.balance === 'number') {
      updateData.balance = body.balance;
    }
    if (typeof body.earnings === 'number') {
      updateData.earnings = body.earnings;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ message: "No update data provided" });
    }

    let userId;
    let user = null;

    if (mongoose.Types.ObjectId.isValid(session.user.id)) {
        userId = session.user.id;
    } else if (session.user.email) {
        const userResult = await findUserByEmail(session.user.email);
        if (userResult) {
            userId = userResult.user._id.toString();
        }
    }

    if (!userId) {
        return NextResponse.json({ error: "User not found or Invalid User ID" }, { status: 404 });
    }

    // Try to update in both collections. One will succeed if the user exists.
    const manualUpdateResult = await ManualUser.findByIdAndUpdate(userId, { $set: updateData });
    const googleUpdateResult = await GoogleUser.findByIdAndUpdate(userId, { $set: updateData });

    if (!manualUpdateResult && !googleUpdateResult) {
      return NextResponse.json({ error: "User not found for update" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "User balance and earnings updated." });
  } catch (error) {
    console.error("PATCH /api/user/balance error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
} 