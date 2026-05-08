import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { Invoice } from "@/app/models/Invoice";
import { findUserByEmail } from "@/app/models/User";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    if (!userResult) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    const user = userResult.user;
    
    const { id } = await params;
    const invoice = await Invoice.findOne({ 
      _id: id, 
      userId: user._id 
    });

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found or you don't have permission to cancel it." }, { status: 404 });
    }

    if (invoice.status !== 'pending') {
        return NextResponse.json({ error: "Only pending invoices can be cancelled." }, { status: 400 });
    }

    invoice.status = 'cancelled';
    invoice.updatedAt = new Date();
    await invoice.save();

    return NextResponse.json({ message: "Invoice cancelled successfully", invoice });
  } catch (error) {
    console.error("Error cancelling invoice:", error);
    return NextResponse.json(
      { error: "Failed to cancel invoice" },
      { status: 500 }
    );
  }
} 