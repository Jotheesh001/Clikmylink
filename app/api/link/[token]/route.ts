import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import Link from "@/app/models/Link";
import Click from "@/app/models/Click";
import User from "@/app/models/User";
import mongoose from "mongoose";
import { ManualUser, GoogleUser } from "@/app/models/User";
import Withdrawal from "@/app/models/Withdrawal";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { syncUserEarningsWithLinks } from "@/app/api/utils/syncUserEarningsWithLinks";

const CPM_RATE = 6; // $6 per 1000 views
const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

// Helper to add CORS headers to all responses
function withCORS(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    await dbConnect();
    const { token } = await params;
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");
    const noClick = url.searchParams.get("noClick");
    
    console.log('API called with token:', token);
    console.log('SessionId:', sessionId);
    console.log('NoClick:', noClick);
    
    if (!sessionId) {
      console.log('Missing sessionId, returning error');
      return withCORS(NextResponse.json({ error: "Missing sessionId" }, { status: 400 }));
    }
    
    const link = await Link.findOne({ shortUrl: token });
    console.log('DEBUG: Searching for shortUrl:', token);
    console.log('DEBUG: Link found:', link);
    
    if (!link) {
      console.log('Link not found, returning fallback URL');
      // Fallback: always redirect to the specified URL for old/missing links
      return withCORS(NextResponse.json({ 
        originalUrl: `https://indianchapter.com/contact/?t=${token}`,
        success: false,
        message: "Link not found"
      }));
    }

    // If noClick param is set, just return the original URL (for preview)
    if (noClick) {
      console.log('NoClick requested, returning original URL without tracking');
      return withCORS(NextResponse.json({ 
        originalUrl: link.originalUrl,
        success: true,
        message: "Preview mode"
      }));
    }

    // --- SAFE CLICKING LOGIC ---
    // Get logged-in user (if any)
    let session = null;
    try {
      session = await getServerSession(authOptions);
    } catch {}
    const userId = session?.user?.id;
    
    // Get IP
    const headers = req.headers;
    const ip = headers.get("x-forwarded-for") || headers.get("x-real-ip") || "";
    
    console.log('User ID:', userId);
    console.log('IP:', ip);
    
    // 1. Block self-clicks
    if (userId && link.userId && userId === link.userId.toString()) {
      console.log('Self-click detected, ignoring');
      return withCORS(NextResponse.json({ 
        originalUrl: link.originalUrl, 
        success: true,
        message: "Self-click ignored" 
      }));
    }
    
    // 2. Block repeated clicks by same user in 24h
    if (userId) {
      const recentUserClick = await Click.findOne({
        linkId: link._id,
        userId: userId,
        timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      });
      if (recentUserClick) {
        console.log('Repeated user click detected, ignoring');
        return withCORS(NextResponse.json({ 
          originalUrl: link.originalUrl, 
          success: true,
          message: "Repeated user click ignored" 
        }));
      }
    } else {
      // 3. Block repeated clicks by same IP in 24h (for guests)
      if (ip) {
        const recentIpClick = await Click.findOne({
          linkId: link._id,
          ip: ip,
          timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });
        if (recentIpClick) {
          console.log('Repeated IP click detected, ignoring');
          return withCORS(NextResponse.json({ 
            originalUrl: link.originalUrl, 
            success: true,
            message: "Repeated IP click ignored" 
          }));
        }
      }
    }

    // --- If passed all checks, increment click count and earnings ---
    console.log('Processing valid click');
    await Link.updateOne({ _id: link._id }, { $inc: { clicks: 1, earnings: EARNING_PER_CLICK } });
    
    // Store click details
    const userAgent = headers.get("user-agent") || "";
    const referrer = headers.get("referer") || "";
    await Click.create({
      linkId: link._id,
      sessionId,
      ip,
      userAgent,
      referrer,
      timestamp: new Date(),
      ...(userId ? { userId } : {}),
    });
    
    // Increment user earnings and balance
    if (link.userId) {
      // Try updating ManualUser (by _id)
      if (mongoose.Types.ObjectId.isValid(link.userId)) {
        await User.updateOne(
          { _id: link.userId },
          { $inc: { balance: EARNING_PER_CLICK, earnings: EARNING_PER_CLICK } }
        );
      }
      // Try updating GoogleUser (by googleId)
      const { GoogleUser } = require("@/app/models/User");
      await GoogleUser.updateOne(
        { googleId: link.userId },
        { $inc: { balance: EARNING_PER_CLICK, earnings: EARNING_PER_CLICK } }
      );
      // --- Sync user earnings and balance from all links ---
      await syncUserEarningsWithLinks(link.userId);
    }

    console.log('Click processed successfully, returning original URL:', link.originalUrl);
    return withCORS(NextResponse.json({ 
      originalUrl: link.originalUrl,
      success: true,
      message: "Click processed successfully"
    }));
    
  } catch (error: any) {
    console.error("API /api/link/[token] error:", error);
    return withCORS(NextResponse.json({ 
      error: error.message || "Internal Server Error",
      success: false
    }, { status: 500 }));
  }
}

// Handle OPTIONS requests for CORS preflight
export async function OPTIONS(req: Request) {
  return withCORS(new NextResponse(null, { status: 200 }));
}
