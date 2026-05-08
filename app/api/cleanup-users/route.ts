import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// This route will be called by Vercel Cron every minute
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // Verify the request is from Vercel Cron
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const db = await getDb();
    const now = new Date();

    // Delete unverified users that have expired
    const result = await db.collection("users").deleteMany({
      isVerified: false,
      expiresAt: { $lt: now },
    });

    // Also clean up any expired verification tokens
    const tokenResult = await db.collection("verification_tokens").deleteMany({
      expiresAt: { $lt: now },
    });

    return NextResponse.json({
      success: true,
      message: "Cleanup completed successfully.",
      deletedCount: result.deletedCount,
      deletedTokens: tokenResult.deletedCount,
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    console.error("❌ Cleanup error:", error);

    // Handle specific MongoDB errors
    if (error?.name === 'MongoNetworkError') {
      return NextResponse.json(
        {
          success: false,
          error: "Database Connection Error",
          details: "Could not connect to the database. Please check your network connection.",
        },
        { status: 503 }
      );
    }

    if (error?.name === 'MongoServerError' && error?.code === 18) {
      return NextResponse.json(
        {
          success: false,
          error: "Database Authentication Error",
          details: "Could not authenticate with the database. Please check your credentials.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
        details: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
} 