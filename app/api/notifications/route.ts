import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import Notification from '@/models/Notification';

// GET: List notifications for current user
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await dbConnect();
  const notifications = await Notification.find({ userId: session.user.id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ notifications });
}

// PATCH: Mark notification as read
export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await dbConnect();
  const { notificationId } = await req.json();
  await Notification.updateOne({ _id: notificationId, userId: session.user.id }, { $set: { read: true } });
  return NextResponse.json({ message: 'Notification marked as read' });
}

// POST: (optional) Create a notification (for testing)
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await dbConnect();
  const { type, title, message, data } = await req.json();
  const notification = await Notification.create({
    userId: session.user.id,
    type,
    title,
    message,
    data,
  });
  return NextResponse.json({ notification });
} 