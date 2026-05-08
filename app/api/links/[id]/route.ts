import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';
import { syncUserEarningsWithLinks } from "@/app/api/utils/syncUserEarningsWithLinks";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;

    const link = await Link.findOne({
      shortUrl: id,
      userId: session.user.id,
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    return NextResponse.json(link);
  } catch (error: any) {
    console.error('Error fetching link:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { originalUrl, alias, tags, isHidden } = await req.json();

    await dbConnect();
    const { id } = await params;

    const link = await Link.findOne({
      shortUrl: id,
      userId: session.user.id,
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Check if alias is already taken by another link
    if (alias && alias !== link.shortUrl) {
      const existingLink = await Link.findOne({ shortUrl: alias });
      if (existingLink) {
        return NextResponse.json({ error: 'Alias is already taken' }, { status: 400 });
      }
      link.shortUrl = alias;
    }

    if (originalUrl) link.originalUrl = originalUrl;
    if (tags) link.tags = tags;
    if (typeof isHidden === 'boolean') link.isHidden = isHidden;

    await link.save();

    // Sync user earnings and balance after link update
    await syncUserEarningsWithLinks(link.userId.toString());

    return NextResponse.json(link);
  } catch (error: any) {
    console.error('Error updating link:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const { id } = await params;

    const link = await Link.findOneAndDelete({
      shortUrl: id,
      userId: session.user.id,
    });

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Link deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting link:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}