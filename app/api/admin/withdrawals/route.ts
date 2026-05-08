import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminJwt } from "@/lib/adminAuth";
import dbConnect from "@/lib/dbConnect";
import Withdrawal from "@/app/models/Withdrawal";
import User from "@/app/models/User";
import mongoose from "mongoose";
import { ManualUser, GoogleUser } from "@/app/models/User";
import { Invoice } from "@/app/models/Invoice";
import { withdrawalStatusUpdateTemplate } from '@/components/email/templates/supportTicketTemplates';
import Notification from '@/models/Notification';
import { sendMail } from '@/lib/email';

export async function GET(req: Request) {
  try {
    await dbConnect();

    const withdrawals = await Withdrawal.find({}).sort({ createdAt: -1 }).lean();

    const populatedWithdrawals = await Promise.all(
      withdrawals.map(async (withdrawal) => {
        let user: any = null;
        if (withdrawal.userId) {
          user = await ManualUser.findById(withdrawal.userId).select('name email').lean() || 
                 await GoogleUser.findById(withdrawal.userId).select('name email').lean();
        }
        
        return {
          ...withdrawal,
          userId: user,
        };
      })
    );

    return NextResponse.json({ withdrawals: populatedWithdrawals });
  } catch (error: any) {
    console.error("Error fetching withdrawals:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = verifyAdminJwt(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const body = await req.json();
    const { id, status } = body; // id is the withdrawal request ID

    if (!id || !status) {
      return NextResponse.json({ error: "Withdrawal ID and status are required" }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid Withdrawal ID format" }, { status: 400 });
    }

    const withdrawal = await Withdrawal.findById(id);

    if (!withdrawal) {
      return NextResponse.json({ error: "Withdrawal request not found" }, { status: 404 });
    }
    
    // Manually find the user since they can be in one of two collections
    let user: any = null;
    if (withdrawal.userId) {
      user = await ManualUser.findById(withdrawal.userId) || await GoogleUser.findById(withdrawal.userId);
    }

    if (!user) {
      return NextResponse.json({ error: "User associated with withdrawal not found" }, { status: 404 });
    }

    // Prevent re-processing a completed or rejected request
    if (withdrawal.status === 'completed' || withdrawal.status === 'rejected') {
      return NextResponse.json({ error: `Withdrawal is already ${withdrawal.status}.` }, { status: 400 });
    }

    withdrawal.status = status;
    await withdrawal.save();

    // Send withdrawal status update email
    try {
      await sendMail({
        to: user.email,
        subject: '💸 Withdrawal Status Update — ClickMyLink',
        html: withdrawalStatusUpdateTemplate({
          username: user.name,
          amount: withdrawal.amount.toFixed(2),
          withdrawalId: withdrawal._id.toString(),
          newStatus: status,
          updateTime: new Date().toLocaleString(),
        }),
      });
    } catch (e) { console.error('Failed to send withdrawal status email:', e); }

    // Create in-app notification
    try {
      await Notification.create({
        userId: withdrawal.userId,
        type: 'withdrawal_status',
        title: 'Withdrawal Status Updated',
        message: `Your withdrawal of $${withdrawal.amount.toFixed(2)} is now '${status}'.`,
        data: { withdrawalId: withdrawal._id, status },
      });
    } catch (e) { console.error('Failed to create withdrawal status notification:', e); }

    if (status === 'completed') {
      // Create a corresponding invoice
      const newInvoice = new Invoice({
        userId: user._id,
        amount: withdrawal.amount,
        status: 'paid', // As per the flow, it's paid
        paymentMethod: withdrawal.paymentMethod,
        invoiceNumber: `INV-${Date.now()}`,
        paymentDetails: {
          transactionId: withdrawal._id.toString(),
        },
      });
      await newInvoice.save();

    } else if (status === 'rejected') {
      // If rejected, add the amount back to the user's balance.
      // The frontend optimistic update needs to be reverted, this ensures consistency.
      if (user) {
        user.balance = (user.balance || 0) + withdrawal.amount;
        await user.save();
      }
    }
    
    const populatedWithdrawal = {
      ...withdrawal.toObject(),
      userId: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    };

    return NextResponse.json({
      message: "Withdrawal request updated successfully",
      withdrawal: populatedWithdrawal,
    });
  } catch (error: any) {
    console.error("Error updating withdrawal:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
} 