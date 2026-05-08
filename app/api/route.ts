import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';
import { ManualUser, GoogleUser } from '@/app/models/User';
import { nanoid } from 'nanoid';
import { syncUserEarningsWithLinks } from "@/app/api/utils/syncUserEarningsWithLinks";

const CPM_RATE = 6; // $6 per 1000 views
const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

// Helper function to authenticate API key (copied from /api/shorten/route.ts)
async function authenticateApiKey(apiKey: string | null): Promise<any> {
  if (!apiKey) {
    return null;
  }
  await dbConnect();
  // Check in both user collections
  const manualUser = await ManualUser.findOne({ apiKey });
  if (manualUser) {
    return manualUser;
  }
  const googleUser = await GoogleUser.findOne({ apiKey });
  if (googleUser) {
    return googleUser;
  }
  return null;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const apiKey = searchParams.get('api');
    const longUrl = searchParams.get('url');
    const customAlias = searchParams.get('alias');
    // Optionally support tags as comma-separated
    const tagsParam = searchParams.get('tags');
    const tags = tagsParam ? tagsParam.split(',') : [];

    if (!apiKey) {
      return NextResponse.json({ error: 'Missing API key' }, { status: 401 });
    }
    if (!longUrl) {
      return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
    }
    // Validate URL format
    try {
      new URL(longUrl);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }
    const user = await authenticateApiKey(apiKey);
    if (!user) {
      return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
    }
    await dbConnect();
    // Generate short URL
    const shortUrl = customAlias || nanoid(8);
    // Check if alias is already taken
    if (customAlias) {
      const existingLink = await Link.findOne({ shortUrl: customAlias });
      if (existingLink) {
        return NextResponse.json({ error: 'Custom alias is already taken' }, { status: 400 });
      }
    }
    // Create the link
    const link = await Link.create({
      userId: user.googleId || user._id.toString(),
      originalUrl: longUrl,
      shortUrl,
      tags: tags || [],
      createdAt: new Date(),
    });
    // Sync user earnings and balance after link creation
    await syncUserEarningsWithLinks(user.googleId || user._id.toString());
    // Calculate earnings
    const earnings = (link.clicks || 0) * EARNING_PER_CLICK;
    // Return success response (compatible with most bots)
    return NextResponse.json({
      status: 'success',
      shortenedUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://clipmy.link'}/${shortUrl}`,
      longUrl: longUrl,
      createdAt: link.createdAt,
      clicks: link.clicks || 0,
      id: link._id,
      earnings: earnings,
      message: 'Short URL created successfully'
    });
  } catch (error: any) {
    console.error('Error in /api:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 