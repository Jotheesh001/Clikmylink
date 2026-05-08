import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import { Referral } from "@/app/models/Referral";
import { authenticateApiKey } from "@/app/api/utils/syncUserEarningsWithLinks";

export async function GET(req: Request) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      const userResult = await findUserByEmail(session.user.email);
      if (userResult) user = userResult.user;
    }
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized: Session or API key missing" }, { status: 401 });
    }

    await dbConnect();

    // Debug session data
    console.log('Session data:', {
      email: session?.user?.email,
      referralCode: session?.user?.referralCode,
      fullSession: session
    });

    // Debug user data
    console.log('Database user data:', {
      id: user._id,
      email: user.email,
      referralCode: user.referralCode,
      rawUser: user
    });

    // Get referrals where user is the referrer (by referralCode)
    const manualReferrals = await ManualUser.find({ referredBy: user.referralCode });
    const googleReferrals = await GoogleUser.find({ referredBy: user.referralCode });
    const allReferrals = [...manualReferrals, ...googleReferrals];

    // Calculate referral statistics
    const stats = {
      totalReferrals: allReferrals.length,
      activeReferrals: allReferrals.length, // All are considered active for now
      totalEarnings: 0, // Update if you have earnings logic
      monthlyEarnings: 0 // Update if you have earnings logic
    };

    // Generate referral link using NEXTAUTH_URL
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const referralLink = `${baseUrl}/register?ref=${user.referralCode}`;

    // Format referrals for frontend
    const formattedReferrals = allReferrals.map(ref => ({
      _id: ref._id,
      referredUser: { name: ref.name, email: ref.email },
      createdAt: ref.createdAt,
      status: 'active',
      commission: 0,
      expiresAt: null
    }));

    return NextResponse.json({ 
      referrals: formattedReferrals, 
      stats, 
      referralLink,
      user: {
        id: user._id,
        email: user.email,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    console.error("Error fetching referrals:", error);
    return NextResponse.json(
      { error: "Failed to fetch referrals" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { referralCode } = body;

    if (!referralCode) {
      return NextResponse.json(
        { error: "Referral code is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Get user using findUserByEmail helper
    const userResult = await findUserByEmail(session.user.email);
    if (!userResult) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const user = userResult.user;

    // Find referrer by referral code in both collections
    const manualReferrer = await ManualUser.findOne({ referralCode });
    const googleReferrer = await GoogleUser.findOne({ referralCode });
    const referrer = manualReferrer || googleReferrer;

    if (!referrer) {
      return NextResponse.json(
        { error: "Invalid referral code" },
        { status: 400 }
      );
    }

    // Check if user has already been referred
    const existingReferral = await Referral.findOne({ referredId: user._id });
    if (existingReferral) {
      return NextResponse.json(
        { error: "You have already been referred" },
        { status: 400 }
      );
    }

    // Create new referral
    const referral = await Referral.create({
      referrerId: referrer._id,
      referredId: user._id,
      status: 'active',
      commission: 0, // Will be updated when referral completes
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    });

    return NextResponse.json(referral);
  } catch (error) {
    console.error("Error creating referral:", error);
    return NextResponse.json(
      { error: "Failed to create referral" },
      { status: 500 }
    );
  }
} 