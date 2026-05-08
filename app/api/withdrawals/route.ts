import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Withdrawal from "@/app/models/Withdrawal";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
import mongoose from "mongoose";
import { sendMail } from '@/lib/email';
import { withdrawalRequestTemplate } from '@/components/email/templates/supportTicketTemplates';
import Notification from '@/models/Notification';
import { authenticateApiKey } from "@/app/api/utils/syncUserEarningsWithLinks";

// ------------------------
// POST - Create Withdrawal
// ------------------------

export async function POST(req: Request) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      const id = session.user.id;
      if (mongoose.Types.ObjectId.isValid(id)) {
        user = await ManualUser.findById(id) || await GoogleUser.findById(id);
      } else {
        user = await GoogleUser.findOne({ googleId: id }) || await ManualUser.findOne({ _id: id });
      }
    }
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized: Session or API key missing" }, { status: 401 });
    }
    await dbConnect();
    const body = await req.json();
    const { amount, paymentMethod, paymentDetails } = body;
    if (user.balance < amount) {
      return NextResponse.json(
        { error: "Insufficient balance" },
        { status: 400 }
      );
    }

    const withdrawalData: any = {
      userId: user._id, // ✅ Always store ObjectId for new withdrawals
      amount,
      paymentMethod,
      status: "pending",
    };

    switch (paymentMethod) {
      case "bhim_upi":
        if (!paymentDetails.upiId) {
          return NextResponse.json(
            { error: "UPI ID is required" },
            { status: 400 }
          );
        }
        withdrawalData.paymentDetails = { upiId: paymentDetails.upiId };
        break;

      case "bank_transfer":
        if (!paymentDetails.bankDetails) {
          return NextResponse.json(
            { error: "Bank details are required" },
            { status: 400 }
          );
        }
        withdrawalData.paymentDetails = {
          bankDetails: paymentDetails.bankDetails,
        };
        break;

      case "crypto":
        if (!paymentDetails.cryptoDetails) {
          return NextResponse.json(
            { error: "Crypto details are required" },
            { status: 400 }
          );
        }
        withdrawalData.paymentDetails = {
          cryptoDetails: paymentDetails.cryptoDetails,
        };
        break;

      default:
        return NextResponse.json(
          { error: "Invalid payment method" },
          { status: 400 }
        );
    }

    const withdrawal = await Withdrawal.create(withdrawalData);

    user.balance -= amount;
    await user.save();

    // Send withdrawal request email
    try {
      await sendMail({
        to: user.email,
        subject: '💸 Withdrawal Request Received — ClickMyLink',
        html: withdrawalRequestTemplate({
          username: user.name,
          amount: amount.toFixed(2),
          requestTime: new Date().toLocaleString(),
          withdrawalId: withdrawal._id.toString(),
        }),
      });
    } catch (e) { console.error('Failed to send withdrawal request email:', e); }

    // Create in-app notification
    try {
      await Notification.create({
        userId: session?.user?.id,
        type: 'withdrawal_request',
        title: 'Withdrawal Request Submitted',
        message: `Your withdrawal of $${amount.toFixed(2)} has been submitted for processing.`,
        data: { withdrawalId: withdrawal._id, amount },
      });
    } catch (e) { console.error('Failed to create withdrawal notification:', e); }

    return NextResponse.json({
      message: "Withdrawal request submitted successfully",
      withdrawal,
    });
  } catch (error: any) {
    console.error("POST /api/withdrawals error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

// ------------------------
// GET - Fetch Withdrawals
// ------------------------

export async function GET(req: Request) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      const id = session.user.id;
      if (mongoose.Types.ObjectId.isValid(id)) {
        user = await ManualUser.findById(id) || await GoogleUser.findById(id);
      } else {
        user = await GoogleUser.findOne({ googleId: id }) || await ManualUser.findOne({ _id: id });
      }
    }
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized: Session or API key missing" }, { status: 401 });
    }

    await dbConnect();

    // Fetch withdrawals for both ObjectId and googleId (if present)
    let withdrawals = [];
    if (user.googleId && typeof user.googleId === 'string' && user.googleId.length > 0) {
      const byObjectId = await Withdrawal.find({ userId: user._id });
      const byGoogleId = await Withdrawal.collection.find({ userId: user.googleId }).toArray();
      withdrawals = [...byObjectId, ...byGoogleId];
    } else {
      withdrawals = await Withdrawal.find({ userId: user._id });
    }
    withdrawals.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ withdrawals });
  } catch (error: any) {
    console.error("GET /api/withdrawals error:", error, error?.stack);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
