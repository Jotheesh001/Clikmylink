import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import Link from '@/app/models/Link';
import Click from '@/app/models/Click'; // Import the Click model
import { nanoid } from 'nanoid';
import { syncUserEarningsWithLinks } from "@/app/api/utils/syncUserEarningsWithLinks";
import { authenticateApiKey } from "@/app/api/utils/syncUserEarningsWithLinks";

const CPM_RATE = 6; // $6 per 1000 views
const EARNING_PER_CLICK = CPM_RATE / 1000; // $0.006 per click

export async function POST(req: Request) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user) {
      user = { _id: session.user.id };
    }
    if (!user) {
      const authHeader = req.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { originalUrl, alias, tags } = await req.json();

    if (!originalUrl) {
      return NextResponse.json({ error: 'Original URL is required' }, { status: 400 });
    }

    await dbConnect();

    // Generate short URL
    const shortUrl = alias || nanoid(8);

    // Check if alias is already taken
    if (alias) {
      const existingLink = await Link.findOne({ shortUrl: alias });
      if (existingLink) {
        return NextResponse.json({ error: 'Alias is already taken' }, { status: 400 });
      }
    }

    const link = await Link.create({
      userId: user.googleId || user._id.toString(),
      originalUrl,
      shortUrl,
      tags: tags || [],
    });

    // Sync user earnings and balance after link creation
    await syncUserEarningsWithLinks(user.googleId || user._id.toString());

    return NextResponse.json(link);
  } catch (error: any) {
    console.error('Error creating link:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    let user = null;
    const session = await getServerSession(authOptions);
    if (session?.user) {
      user = { _id: session.user.id };
    }
    if (!user) {
      const authHeader = request.headers.get('authorization');
      user = await authenticateApiKey(authHeader);
    }
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const filterStatus = searchParams.get("filterStatus") || "all";
    const hidden = searchParams.get("hidden") === "true";
    const month = searchParams.get("month"); // e.g., "2024-06"
    let dateFilter = {};
    if (month) {
      const [year, monthNum] = month.split('-').map(Number);
      const start = new Date(year, monthNum - 1, 1);
      const end = new Date(year, monthNum, 1);
      dateFilter = { createdAt: { $gte: start, $lt: end } };
    }

    await dbConnect();

    // Build query
    const query: any = { userId: user.googleId || user._id.toString(), ...dateFilter };
    
    // Add search filter
    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: "i" } },
        { shortUrl: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } }
      ];
    }

    // Add status filter
    if (filterStatus === "hidden") {
      query.isHidden = true;
    } else if (filterStatus === "active") {
      query.isHidden = false;
    }

    // For hidden links page
    if (hidden) {
      query.isHidden = true;
    }

    // Get total count
    const total = await Link.countDocuments(query);

    // Get links with pagination and sorting
    let links = await Link.find(query)
      .sort({ [sortBy]: sortBy === "title" ? 1 : -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // Calculate earnings for each link in real time
    links = links.map(link => ({
      ...link,
      earnings: (link.clicks || 0) * EARNING_PER_CLICK,
    }));

    // Calculate statistics
    const stats = {
      totalLinks: total,
      totalClicks: await Link.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: "$clicks" } } }
      ]).then(result => result[0]?.total || 0),
      totalEarnings: await Link.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: "$clicks" } } }
      ]).then(result => ((result[0]?.total || 0) * EARNING_PER_CLICK)),
      hiddenLinks: await Link.countDocuments({ ...query, isHidden: true })
    };

    // --- NEW: AGGREGATE DAILY STATS FROM CLICKS COLLECTION ---
    const dailyStatsRaw = await Click.aggregate([
      // 1. Find links for the current user
      {
        $lookup: {
          from: 'links',
          localField: 'linkId',
          foreignField: '_id',
          as: 'link'
        }
      },
      { $unwind: '$link' },
      { $match: { 'link.userId': user.googleId || user._id.toString() } },
      
      // 2. Filter clicks by the selected month
      {
        $match: {
          timestamp: {
            $gte: new Date(month ? month + '-01' : new Date().setDate(1)),
            $lt: new Date(month ? new Date(new Date(month + '-01').setMonth(new Date(month + '-01').getMonth() + 1)) : new Date(new Date().setMonth(new Date().getMonth() + 1)))
          }
        }
      },

      // 3. Group by date and calculate stats
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          views: { $sum: 1 },
          earnings: { $sum: EARNING_PER_CLICK }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Fill missing days for the selected month
    let daysInMonth = 31;
    let year = new Date().getFullYear();
    let monthNum = new Date().getMonth();
    if (month) {
      [year, monthNum] = month.split('-').map(Number);
      monthNum = monthNum - 1;
    }
    const start = new Date(year, monthNum, 1);
    const end = new Date(year, monthNum + 1, 0);
    daysInMonth = end.getDate();
    const dailyStatsMap = Object.fromEntries(dailyStatsRaw.map(row => [row._id, row]));
    const dailyStats = Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(year, monthNum, i + 1);
      const key = date.toISOString().split('T')[0];
      const row = dailyStatsMap[key];
      return {
        date: key,
        views: row ? row.views : 0,
        earnings: row ? row.earnings : 0,
        cpm: row && row.views > 0 ? (row.earnings / row.views) * 1000 : 0,
        referralEarnings: 0 // Placeholder
      };
    });

    return NextResponse.json({
      links,
      stats,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: page,
        perPage: limit
      },
      dailyStats
    });
  } catch (error: any) {
    console.error("Error fetching links:", error);
    return NextResponse.json(
      { error: "Failed to fetch links" },
      { status: 500 }
    );
  }
} 