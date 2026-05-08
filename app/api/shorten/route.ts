import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';
import { ManualUser, GoogleUser } from '@/app/models/User';
import { nanoid } from 'nanoid';
import { syncUserEarningsWithLinks } from "@/app/api/utils/syncUserEarningsWithLinks";

const CPM_RATE = 6; // $6 per 1000 views
const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

// Helper function to authenticate API key
async function authenticateApiKey(authHeader: string | null): Promise<any> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const apiKey = authHeader.substring(7); // Remove 'Bearer ' prefix
  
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

export async function POST(req: Request) {
  try {
    // Get authorization header
    const authHeader = req.headers.get('authorization');
    const user = await authenticateApiKey(authHeader);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or missing API key' },
        { status: 401 }
      );
    }

    // Parse request body
    const { longUrl, customAlias, tags } = await req.json();

    // Validate required fields
    if (!longUrl) {
      return NextResponse.json(
        { error: 'longUrl is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(longUrl);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Generate short URL
    const shortUrl = customAlias || nanoid(8);

    // Check if alias is already taken
    if (customAlias) {
      const existingLink = await Link.findOne({ shortUrl: customAlias });
      if (existingLink) {
        return NextResponse.json(
          { error: 'Custom alias is already taken' },
          { status: 400 }
        );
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

    // Return success response
    return NextResponse.json({
      success: true,
      shortUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://clipmy.link'}/${shortUrl}`,
      longUrl: longUrl,
      createdAt: link.createdAt,
      clicks: link.clicks || 0,
      id: link._id,
      earnings: earnings,
      message: 'Short URL created successfully'
    });

  } catch (error: any) {
    console.error('Error creating short URL:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET method for API documentation
export async function GET() {
  return NextResponse.json({
    message: 'URL Shortening API',
    version: '1.0.0',
    endpoints: {
      shorten: {
        method: 'POST',
        url: '/api/shorten',
        description: 'Create a shortened URL',
        authentication: 'Bearer API_KEY required',
        body: {
          longUrl: 'string (required)',
          customAlias: 'string (optional)',
          tags: 'array (optional)'
        }
      }
    }
  });
} 