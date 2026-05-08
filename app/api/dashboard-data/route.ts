import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ManualUser, GoogleUser, findUserByEmail } from '@/app/models/User';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';
import Click from '@/app/models/Click';
import mongoose from 'mongoose';
import { authenticateApiKey } from "@/app/api/utils/syncUserEarningsWithLinks";

export async function GET(req: any) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user?.email) {
      const userResult = await findUserByEmail(session.user.email);
      if (userResult) user = userResult.user;
    }
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized: Session or API key missing" }, { status: 401 });
    }

    try {
      await dbConnect();
    } catch (error) {
      console.error('Database connection error:', error);
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Only call findUserByEmail if session and session.user are defined
    if (session?.user?.email) {
      const userResult = await findUserByEmail(session.user.email);
      if (!userResult) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }
      user = userResult.user;
    }

    const CPM_RATE = 6; // $6 per 1000 views
    const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

    // --- Robust Google/Manual user query pattern ---
    let links = [];
    if (user.googleId) {
      const byObjectId = await Link.find({ userId: user._id }, { _id: 1, clicks: 1, updatedAt: 1 });
      const byGoogleId = await Link.find({ userId: user.googleId }, { _id: 1, clicks: 1, updatedAt: 1 });
      links = [...byObjectId, ...byGoogleId];
    } else {
      links = await Link.find({ userId: user._id }, { _id: 1, clicks: 1, updatedAt: 1 });
    }
    // Always sum clicks from Link model for totalViews and earnings
    const totalViews = links.reduce((sum: number, l: any) => sum + (l.clicks || 0), 0);
    const earnings = totalViews * EARNING_PER_CLICK;
    // Define linkIds for Click aggregation
    const linkIds = links.map((l) => (typeof l._id === 'string' ? new mongoose.Types.ObjectId(l._id) : l._id));

    // Calculate total withdrawn
    const Withdrawal = require('@/app/models/Withdrawal').default;
    let withdrawals = [];
    if (user.googleId && typeof user.googleId === 'string' && user.googleId.length > 0) {
      const byObjectId = await Withdrawal.find({ userId: user._id, status: { $in: ["pending", "processing", "completed"] } });
      const byGoogleId = await Withdrawal.collection.find({
        userId: user.googleId,
        status: { $in: ["pending", "processing", "completed"] }
      }).toArray();
      withdrawals = [...byObjectId, ...byGoogleId];
    } else {
      withdrawals = await Withdrawal.find({ userId: user._id, status: { $in: ["pending", "processing", "completed"] } });
    }
    const totalWithdrawn = withdrawals.reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
    const balance = earnings - totalWithdrawn;

    // Get current month earnings in real time
    const currentDate = new Date();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    let monthLinks = [];
    if (user.googleId) {
      const byObjectId = await Link.find({ userId: user._id, updatedAt: { $gte: firstDayOfMonth } }, { clicks: 1 });
      const byGoogleId = await Link.find({ userId: user.googleId, updatedAt: { $gte: firstDayOfMonth } }, { clicks: 1 });
      monthLinks = [...byObjectId, ...byGoogleId];
    } else {
      monthLinks = await Link.find({ userId: user._id, updatedAt: { $gte: firstDayOfMonth } }, { clicks: 1 });
    }
    const monthViews = monthLinks.reduce((sum, l) => sum + (l.clicks || 0), 0);
    const currentMonthEarnings = monthViews * EARNING_PER_CLICK;

    // Get days param from query (default 14)
    let days = 14;
    if (req && req.url) {
      const url = new URL(req.url, 'http://localhost');
      const daysParam = url.searchParams.get('days');
      if (daysParam && !isNaN(Number(daysParam))) {
        days = Math.max(1, Math.min(60, Number(daysParam)));
      }
    }

    // Aggregate clicks by day for the last N days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    let clickHistory = await Click.aggregate([
      { $match: { linkId: { $in: linkIds }, timestamp: { $gte: startDate } } },
      { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
        clicks: { $sum: 1 }
      }},
      { $sort: { _id: 1 } }
    ]);

    // Fallback: if clickHistory is empty, use Link model's clicks field for today
    if (clickHistory.length === 0) {
      // Only show today's clicks from Link model
      const today = new Date();
      const key = today.toISOString().split('T')[0];
      const totalClicksToday = links.reduce((sum, l) => sum + (l.clicks || 0), 0);
      clickHistory = [{ _id: key, clicks: totalClicksToday }];
    }

    // Fill missing days with 0 clicks and calculate daily/cumulative earnings and balance
    const clickHistoryMap = Object.fromEntries(clickHistory.map(row => [row._id, row.clicks]));
    let cumulativeEarnings = 0;
    let cumulativeWithdrawn = 0;
    // For withdrawals by day
    const withdrawalsByDay: { [key: string]: number } = {};
    withdrawals.forEach((w: any) => {
      const day = w.createdAt.toISOString().split('T')[0];
      withdrawalsByDay[day] = (withdrawalsByDay[day] || 0) + (w.amount || 0);
    });
    const clicksData = Array.from({ length: days }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (days - 1 - i));
      const key = date.toISOString().split('T')[0];
      const dailyClicks = clickHistoryMap[key] || 0;
      const dailyEarnings = dailyClicks * EARNING_PER_CLICK;
      cumulativeEarnings += dailyEarnings;
      if (withdrawalsByDay[key]) {
        cumulativeWithdrawn += withdrawalsByDay[key];
      }
      const dailyBalance = cumulativeEarnings - cumulativeWithdrawn;
      return {
        date: key,
        clicks: dailyClicks,
        earnings: dailyEarnings,
        cumulativeEarnings,
        cumulativeBalance: dailyBalance
      };
    });

    // Return dashboard data
    return NextResponse.json({
      balance,
      earnings,
      referralEarnings: user.referralEarnings || 0,
      totalViews,
      averageCPM: totalViews > 0 ? (earnings / (totalViews / 1000)) : 0,
      currentMonthEarnings,
      lastLogin: user.lastLogin || new Date(),
      settings: user.settings || {
        notifications: {
          email: true,
          push: true
        },
        theme: 'system'
      },
      clicksData
    });
  } catch (error: any) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { error: error.message || 'Something went wrong' },
      { status: 500 }
    );
  }
} 