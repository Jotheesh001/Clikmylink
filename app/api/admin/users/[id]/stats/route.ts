import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser } from "@/app/models/User";
import Withdrawal from "@/app/models/Withdrawal";
import Link from "@/app/models/Link";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await dbConnect();
    const { id } = await params;
    // Find user
    const user = await ManualUser.findById(id) || await GoogleUser.findById(id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    // Calculate earnings
    const links = await Link.find({ userId: user._id.toString() }, { clicks: 1 });
    const CPM_RATE = 6;
    const EARNING_PER_CLICK = CPM_RATE / 1000;
    const totalEarnings = links.reduce((sum, l) => sum + (l.clicks || 0), 0) * EARNING_PER_CLICK;
    // Withdrawals
    const withdrawals = await Withdrawal.find({ userId: user._id.toString() });
    const totalWithdrawn = withdrawals.filter(w => w.status === 'completed').reduce((sum, w) => sum + (w.amount || 0), 0);
    const pendingPayout = withdrawals.filter(w => w.status === 'pending' || w.status === 'processing').reduce((sum, w) => sum + (w.amount || 0), 0);
    const availableBalance = totalEarnings - totalWithdrawn - pendingPayout;
    return NextResponse.json({
      totalEarnings,
      availableBalance,
      pendingPayout,
      totalWithdrawn,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch user stats" }, { status: 500 });
  }
} 