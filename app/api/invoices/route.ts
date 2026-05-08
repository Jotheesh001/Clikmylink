import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import { Invoice } from "@/app/models/Invoice";
import { ManualUser, GoogleUser, findUserByEmail } from "@/app/models/User";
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

    // Find invoices using the user's MongoDB _id
    const invoices = await Invoice.find({ userId: user._id })
      .sort({ createdAt: -1 });

    return NextResponse.json({ invoices });
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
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
    const { amount, description } = body;

    if (!amount || !description) {
      return NextResponse.json(
        { error: "Amount and description are required" },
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

    // Create new invoice using the user's MongoDB _id
    const invoice = await Invoice.create({
      userId: user._id,
      amount,
      description,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
} 