import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminJwt } from "@/lib/adminAuth";
import dbConnect from "@/lib/dbConnect";
import { Invoice } from "@/app/models/Invoice";
import { findUserByEmail } from "@/app/models/User";

export async function GET(req: NextRequest) {
  try {
    const admin = verifyAdminJwt(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // Find all invoices and populate user data
    const invoices = await Invoice.find({})
      .populate('userId', 'name email') // To show user info in the admin panel
      .sort({ createdAt: -1 });

    return NextResponse.json({ invoices });
  } catch (error) {
    console.error("Error fetching all invoices for admin:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
} 