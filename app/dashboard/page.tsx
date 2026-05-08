"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign';
import Users from 'lucide-react/dist/esm/icons/users';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import Calendar from 'lucide-react/dist/esm/icons/calendar';
import Eye from 'lucide-react/dist/esm/icons/eye';
import LinkIcon from 'lucide-react/dist/esm/icons/link'; // aliased as LinkIcon
import Star from 'lucide-react/dist/esm/icons/star';
import ShoppingBag from 'lucide-react/dist/esm/icons/shopping-bag';
import ArrowLeftRight from 'lucide-react/dist/esm/icons/arrow-left-right';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, getDaysInMonth, isThisMonth, isThisYear } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface DashboardData {
  summary: {
    totalViews: number;
    totalEarnings: number;
    referralEarnings: number;
    averageCPM: number;
  };
  announcements: Array<{
    date: string;
    title: string;
    content: string;
  }>;
  statisticsGraph: Array<{
    date: string;
    views: number;
  }>;
  earningsTable: Array<{
    date: string;
    views: number;
    earnings: number;
    cpm: number;
    referralEarnings: number;
  }>;
}

const defaultData: DashboardData = {
  summary: {
    totalViews: 0,
    totalEarnings: 0,
    referralEarnings: 0,
    averageCPM: 0
  },
  announcements: [
    {
      date: "5/14/25, 7:37 PM",
      title: "CPM Increased",
      content: "CPM increased:\nIndia - $6.00\nUnited States - $8.00\nCheck full updated CPM rates here"
    },
    {
      date: "11/9/24, 9:28 AM",
      title: "We Value Your Feedback!",
      content: "At ShrinkMe.io, we cherish your experience. If you've had a great experience with us, please consider leaving a 5-star review on TrustPilot and sharing your feedback."
    },
    {
      date: "2/19/24, 6:02 PM",
      title: "Policy Violation Update 19 Feb 2024",
      content: "Do not hide your traffic source. If you do, your account may be subject to a verification process, which could delay your payment.\nAvoid clicking on your own links as our system will automatically identify and exclude those views from the counter.\nChild pornography is strictly prohibited and not allowed on our platform. Associated account will get banned without any notice."
    }
  ],
  statisticsGraph: Array.from({ length: 30 }, (_, i) => ({
    date: format(new Date(2025, 5, i + 1), 'yyyy-MM-dd'),
    views: 0
  })),
  earningsTable: Array.from({ length: 30 }, (_, i) => ({
    date: format(new Date(2025, 5, i + 1), 'yyyy-MM-dd'),
    views: 0,
    earnings: 0,
    cpm: 0,
    referralEarnings: 0
  }))
};

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0,
    totalEarnings: 0,
    hiddenLinks: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  type DailyStat = { date: string; views: number; earnings?: number; cpm?: number; referralEarnings?: number };
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([]);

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
  const dailyStatsMap = Object.fromEntries((dailyStats || []).map(row => [row.date, row]));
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

  useEffect(() => {
    // Referral code logic for Google signups
    const referrer = localStorage.getItem("referrer");
    if (referrer) {
      fetch("/api/user/profile/referral", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referrer }),
      })
        .then(() => {
          localStorage.removeItem("referrer");
        })
        .catch(() => {
          // Ignore errors, user can retry on next load
        });
    }
    const fetchStats = async () => {
      try {
        const response = await fetch(`/api/links?month=${selectedMonth}`);
        if (!response.ok) throw new Error('Failed to fetch stats');
        const jsonData = await response.json();
        setStats(jsonData.stats);
        setDailyStats(jsonData.dailyStats || []);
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
    return (
      <div className="flex items-center justify-center min-h-screen text-red-500">
        Error: {error}
      </div>
    );
  }

  return (
    <motion.div className="p-6 space-y-6" initial="hidden" animate="visible">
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
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">{stats.totalClicks.toLocaleString()}</h3>
                <p className="text-sm">Total Views</p>
              </div>
              <BarChart3 className="h-8 w-8" />
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-blue-400 to-blue-700 text-white">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</h3>
                <p className="text-sm">Total Earnings</p>
              </div>
              <ShoppingBag className="h-8 w-8" />
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-green-400 to-green-700 text-white">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">$0.00</h3>
                <p className="text-sm">Referral Earnings</p>
              </div>
              <ArrowLeftRight className="h-8 w-8" />
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-red-400 to-red-700 text-white">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">{stats.totalClicks > 0 ? ((stats.totalEarnings / stats.totalClicks) * 1000).toFixed(2) : '0.00'}</h3>
                <p className="text-sm">Average CPM</p>
              </div>
              <DollarSign className="h-8 w-8" />
            </div>
          </div>
        </Card>
      </div>

      {/* Announcements */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Announcements</h2>
        </div>
        <div className="space-y-4">
          {(defaultData?.announcements ?? []).map((announcement, index) => {
            // Replace only the word 'here' with a link
            const contentWithLink = announcement.content.replace(
              /\bhere\b/g,
              '<a href="/cpm" class="text-blue-600 underline" target="_blank" rel="noopener noreferrer">here</a>'
            );
            return (
              <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <Calendar className="h-4 w-4" />
                  <span>{announcement.date}</span>
                </div>
                <h3 className="font-medium mb-2">{announcement.title}</h3>
                <div className="text-sm whitespace-pre-line" dangerouslySetInnerHTML={{ __html: contentWithLink }} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Statistics Graph (AreaChart) below Announcements, above Table */}
      <div className="mb-2 text-lg font-semibold">
        {`Statistics for ${format(new Date(selectedMonth + '-01'), 'MMMM yyyy')}`}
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
    </motion.div>
  );
}