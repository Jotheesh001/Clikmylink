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

    const { status } = await request.json();
    if (!status || !['paid', 'failed'].includes(status)) {
      return NextResponse.json({ error: "Invalid status provided." }, { status: 400 });
    }
    
    await dbConnect();

    const userResult = await findUserByEmail(session.user.email);
    if (!userResult || userResult.user.role !== 'admin') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    }

    invoice.status = status;
    invoice.updatedAt = new Date();
    await invoice.save();

    // Here you might also trigger logic to adjust user balance if the payment failed.
    // For now, we just update the status.

    return NextResponse.json({ message: "Invoice status updated successfully", invoice });
  } catch (error) {
    console.error("Error updating invoice status:", error);
    return NextResponse.json(
      { error: "Failed to update invoice status" },
      { status: 500 }
    );
  }
} 