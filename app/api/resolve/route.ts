import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';

// GET /api/resolve?shortUrl=xxxxxxx
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shortUrl = searchParams.get('shortUrl');

  if (!shortUrl) {
    return NextResponse.json({ error: 'Missing shortUrl parameter' }, { status: 400 });
  }

  await dbConnect();
  const link = await Link.findOne({ shortUrl });

  if (!link) {
    return NextResponse.json({ error: 'Short URL not found' }, { status: 404 });
  }

  return NextResponse.json({
    originalUrl: link.originalUrl,
    shortUrl: link.shortUrl,
    userId: link.userId,
    createdAt: link.createdAt,
    clicks: link.clicks || 0,
    tags: link.tags || [],
    title: link.title || null,
    expiresAt: link.expiresAt || null,
  });
} 