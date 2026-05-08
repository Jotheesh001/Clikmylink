import { NextResponse, NextRequest } from 'next/server';
import { verifyAdminJwt } from '@/lib/adminAuth';
import dbConnect from '@/lib/dbConnect';
import SupportTicket from '@/app/models/SupportTicket';
import mongoose from 'mongoose';
import { sendMail } from '@/lib/email';
import { supportTicketStatusChangedTemplate } from '@/components/email/templates/supportTicketTemplates';
import { ManualUser, GoogleUser } from '@/app/models/User';
import Notification from '@/models/Notification';

// GET: List all support tickets (admin)
export async function GET(req: Request) {
  try {
    await dbConnect();
    const tickets = await SupportTicket.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ tickets });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
}

// PATCH: Update ticket status or add admin reply
export async function PATCH(req: NextRequest) {
  try {
    const admin = verifyAdminJwt(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await dbConnect();
    const { id, status, adminMessage } = await req.json();
    if (!id || (!status && !adminMessage)) {
      return NextResponse.json({ error: 'Ticket ID and update data required' }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid Ticket ID format' }, { status: 400 });
    }
    const ticket = await SupportTicket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }
    if (status) {
      ticket.status = status;
    }
    if (adminMessage) {
      ticket.responses.push({
        responderId: admin.id,
        message: adminMessage,
        createdAt: new Date(),
      });
    }
    await ticket.save();

    // Notify user by email
    let user = null;
    if (mongoose.Types.ObjectId.isValid(ticket.userId)) {
      user = await ManualUser.findById(ticket.userId) || await GoogleUser.findById(ticket.userId);
    }
    if (!user && ticket.userId && typeof ticket.userId === 'string') {
      user = await ManualUser.findOne({ email: ticket.userId }) || await GoogleUser.findOne({ email: ticket.userId });
    }
    if (user) {
      await sendMail({
        to: user.email,
        subject: `📢 Support Ticket Update — ClickMyLink`,
        html: supportTicketStatusChangedTemplate({
          username: user.name,
          ticketId: ticket._id.toString(),
          newStatus: ticket.status,
          updateTime: new Date().toLocaleString(),
          replyMessage: adminMessage || '',
        }),
      });
      // Create in-app notification
      await Notification.create({
        userId: user._id,
        type: 'support_ticket_status',
        title: 'Support Ticket Updated',
        message: `Your support ticket #${ticket._id} is now '${ticket.status}'.${adminMessage ? ' Admin replied: ' + adminMessage : ''}`,
        data: { ticketId: ticket._id, status: ticket.status, adminMessage },
      });
    }
    return NextResponse.json({ message: 'Ticket updated', ticket });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Something went wrong' }, { status: 500 });
  }
} 