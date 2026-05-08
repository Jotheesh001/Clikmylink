"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import Users from 'lucide-react/dist/esm/icons/users';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Smartphone from 'lucide-react/dist/esm/icons/smartphone';
import Monitor from 'lucide-react/dist/esm/icons/monitor';
import Tablet from 'lucide-react/dist/esm/icons/tablet';
import Calendar from 'lucide-react/dist/esm/icons/calendar';
import Filter from 'lucide-react/dist/esm/icons/filter';
import Download from 'lucide-react/dist/esm/icons/download';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line
} from "recharts";
import { format, getDaysInMonth } from "date-fns";

interface ClickData {
  date: string;
  clicks: number;
  earnings: number;
}

interface DeviceData {
  name: string;
  value: number;
  color: string;
  count: number;
}

interface CountryData {
  country: string;
  clicks: number;
  earnings: number;
  flag: string;
}

interface ReferrerData {
  source: string;
  clicks: number;
  percentage: number;
}

interface HourlyData {
  hour: number;
  clicks: number;
}

interface DashboardData {
  clicksData: ClickData[];
  deviceData: DeviceData[];
  countryData: CountryData[];
  referrerData: ReferrerData[];
  hourlyData: HourlyData[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1
  }
};

export default function StatisticsPage() {
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0,
    totalEarnings: 0,
    balance: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [dailyStats, setDailyStats] = useState([]);
  const [withdrawn, setWithdrawn] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`/api/links?month=${selectedMonth}`);
        if (!response.ok) throw new Error('Failed to fetch stats');
        const jsonData = await response.json();
        setStats(jsonData.stats);
        setDailyStats(jsonData.dailyStats || []);
        // Fetch total withdrawn
        const withdrawalsRes = await fetch('/api/withdrawals');
        if (withdrawalsRes.ok) {
          const withdrawalsData = await withdrawalsRes.json();
          const totalWithdrawn = (withdrawalsData.withdrawals || [])
            .filter((w: any) => w.status === 'completed')
            .reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
          setWithdrawn(totalWithdrawn);
        } else {
          setWithdrawn(0);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // 10 seconds
    return () => clearInterval(interval);
  }, [selectedMonth]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  if (error) {
    return <div className="text-center text-red-500 py-10">{error}</div>;
  }

  // Helper to generate all days for the selected month
  function getMonthDays(selectedMonth: string) {
    const [year, month] = selectedMonth.split('-').map(Number);
    const days = getDaysInMonth(new Date(year, month - 1));
    return Array.from({ length: days }, (_, i) => {
      const date = new Date(year, month - 1, i + 1);
      return format(date, 'yyyy-MM-dd');
    });
  }

  // Merge API dailyStats with all days in the month
  const monthDays = getMonthDays(selectedMonth);
  const dailyStatsMap = Object.fromEntries((dailyStats || []).map((row: any) => [row.date, row]));
  const mergedStats = monthDays.map(date => {
    const row = dailyStatsMap[date];
    return {
      date,
      views: row ? row.views : 0,
      earnings: row ? row.earnings : 0,
      cpm: row ? row.cpm : 0,
      referralEarnings: row ? row.referralEarnings : 0
    };
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Month Selector */}
      <div className="text-center mb-6">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-[300px]">
            <SelectValue placeholder="Select month" />
          </SelectTrigger>
          <SelectContent>
            {Array.from({ length: 2 }, (_, i) => {
              const date = new Date();
              date.setMonth(date.getMonth() - i);
              const value = format(date, 'yyyy-MM');
              const label = format(date, 'MMMM yyyy');
              return (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <BarChart3 className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicks.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average CPM</CardTitle>
            <Users className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicks > 0 ? ((stats.totalEarnings / stats.totalClicks) * 1000).toFixed(2) : '0.00'}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <TrendingUp className="h-5 w-5 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(Number(stats.totalEarnings) - Number(withdrawn)).toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Statistics Graph (AreaChart) below cards, above Table */}
      <div className="mb-2 text-lg font-semibold">
        Clicks & Earnings Over Time
      </div>
      <Card className="mb-6">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mergedStats} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e42" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e42" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={value => {
                  const d = new Date(value);
                  return format(d, 'MMM d');
                }}
                className="text-xs"
              />
              <YAxis className="text-xs" />
              <Tooltip
                labelFormatter={value => new Date(value).toLocaleDateString()}
                formatter={(value, name) => {
                  if (name === 'views') return [`${value} clicks`, 'Clicks'];
                  if (name === 'earnings') return [`$${Number(value).toFixed(2)}`, 'Earnings'];
                  return value;
                }}
              />
              <Area
                type="monotone"
                dataKey="views"
                stroke="#22c55e"
                fillOpacity={1}
                fill="url(#colorClicks)"
              />
              <Area
                type="monotone"
                dataKey="earnings"
                stroke="#f59e42"
                fillOpacity={1}
                fill="url(#colorEarnings)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Statistics Table (dates) below the graph */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Statistics</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left py-2">Date</th>
                <th className="text-right py-2">Views</th>
                <th className="text-right py-2">Link Earnings</th>
                <th className="text-right py-2">Daily CPM</th>
                <th className="text-right py-2">Referral Earnings</th>
              </tr>
            </thead>
            <tbody>
              {mergedStats.map((row, index) => (
                <tr key={index} className="border-b last:border-0">
                  <td className="py-2">{row.date}</td>
                  <td className="text-right py-2">{row.views}</td>
                  <td className="text-right py-2">${row.earnings?.toFixed(2)}</td>
                  <td className="text-right py-2">{row.cpm?.toFixed(2)}</td>
                  <td className="text-right py-2">${row.referralEarnings?.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}