import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import SupportTicket from '@/app/models/SupportTicket';
import mongoose from 'mongoose';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    const { id, message } = await req.json();
    if (!id || !message) {
      return NextResponse.json({ error: 'Ticket ID and message required' }, { status: 400 });
    }
    let ticket = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      ticket = await SupportTicket.findById(id);
    } else {
      ticket = await SupportTicket.findOne({ _id: id });
    }
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }
    if (ticket.userId.toString() !== session.user.id.toString()) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    ticket.responses.push({
      responderId: session.user.id,
      message,
      createdAt: new Date(),
    });
    await ticket.save();
    return NextResponse.json({ message: 'Reply added', ticket });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
} 