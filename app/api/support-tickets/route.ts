import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import SupportTicket from '@/app/models/SupportTicket';
import { sendMail } from '@/lib/email';
import { supportTicketCreatedTemplate } from '@/components/email/templates/supportTicketTemplates';
import { ManualUser, GoogleUser } from '@/app/models/User';
import mongoose from 'mongoose';
import Notification from '@/models/Notification';

// POST: Create a new support ticket
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    const { subject, category, priority, message } = await req.json();
    if (!subject || !category || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const ticket = await SupportTicket.create({
      userId: session.user.id,
      subject,
      category,
      priority: priority || 'medium',
      message,
      status: 'open',
    });

    // Find user for email
    let user = null;
    if (mongoose.Types.ObjectId.isValid(session.user.id)) {
      user = await ManualUser.findById(session.user.id);
      if (!user) user = await GoogleUser.findById(session.user.id);
    }
    if (!user && session.user.email) {
      user = await ManualUser.findOne({ email: session.user.email }) || await GoogleUser.findOne({ email: session.user.email });
    }
    if (user) {
      await sendMail({
        to: user.email,
        subject: '🎫 Support Ticket Submitted — ClickMyLink',
        html: supportTicketCreatedTemplate({
          username: user.name,
          subject,
          priority: priority || 'medium',
          ticketId: ticket._id.toString(),
        }),
      });
      // Create in-app notification
      await Notification.create({
        userId: session.user.id,
        type: 'support_ticket_created',
        title: 'Support Ticket Created',
        message: `Your support ticket '${subject}' has been submitted.`,
        data: { ticketId: ticket._id, subject },
      });
    }
    return NextResponse.json({ message: 'Support ticket created', ticket });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
}

// GET: List current user's support tickets
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    const tickets = await SupportTicket.find({ userId: session.user.id }).sort({ createdAt: -1 });
    return NextResponse.json({ tickets });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
} 