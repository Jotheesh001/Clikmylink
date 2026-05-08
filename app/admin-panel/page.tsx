"use client";

import { motion } from "framer-motion";
import { 
  LayoutDashboard, Users, CreditCard, Bell,
  DollarSign, Wrench, Link as LinkIcon,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { useState, useEffect } from "react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingWithdrawals: 0,
    totalLinks: 0,
    withdrawalsCompleted: 0,
    totalWithdrawnAmount: 0,
  });

  const fetchStats = async () => {
    try {
      // Try admin users API first
      let totalUsers = 0;
      let usersRes = await fetch("/api/admin/users");
      let usersData = usersRes.ok ? await usersRes.json() : { users: [] };
      if (usersData.users && usersData.users.length > 0) {
        totalUsers = usersData.users.length;
      } else {
        // Fallback: try fetching from /api/users and /api/googleusers if available
        let manualUsers = [];
        let googleUsers = [];
        try {
          const manualRes = await fetch("/api/users");
          if (manualRes.ok) {
            const manualData = await manualRes.json();
            manualUsers = manualData.users || [];
          }
        } catch {}
        try {
          const googleRes = await fetch("/api/googleusers");
          if (googleRes.ok) {
            const googleData = await googleRes.json();
            googleUsers = googleData.users || [];
          }
        } catch {}
        totalUsers = manualUsers.length + googleUsers.length;
      }
      // Fetch withdrawals
      const withdrawalsRes = await fetch("/api/admin/withdrawals");
      const withdrawalsData = withdrawalsRes.ok ? await withdrawalsRes.json() : { withdrawals: [] };
      const withdrawals = withdrawalsData.withdrawals || [];
      // Fetch links (admin endpoint needed, fallback to user endpoint for now)
      const linksRes = await fetch("/api/admin/links");
      const linksData = linksRes.ok ? await linksRes.json() : { totalLinks: 0 };
      // Fetch announcements
      const announcementsRes = await fetch("/api/admin/announcements");
      const announcementsData = announcementsRes.ok ? await announcementsRes.json() : { announcements: [] };

      setStats({
        totalUsers,
        pendingWithdrawals: withdrawals.filter((w: any) => w.status === "pending").length,
        withdrawalsCompleted: withdrawals.filter((w: any) => w.status === "completed").length,
        totalWithdrawnAmount: withdrawals.filter((w: any) => w.status === "completed").reduce((sum: number, w: any) => sum + (w.amount || 0), 0),
        totalLinks: linksData.totalLinks || 0,
      });
    } catch (error) {
      // Optionally handle error
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    { title: "Total Users", value: stats.totalUsers.toLocaleString(), icon: Users, color: "text-blue-500" },
    { title: "Pending Withdrawals", value: stats.pendingWithdrawals.toLocaleString(), icon: DollarSign, color: "text-yellow-500" },
    { title: "Withdrawals Completed", value: stats.withdrawalsCompleted.toLocaleString(), icon: CreditCard, color: "text-green-700" },
    { title: "Total Withdrawn Amount", value: `$${stats.totalWithdrawnAmount.toFixed(2)}`, icon: DollarSign, color: "text-green-500" },
    { title: "Total Links Shortened", value: stats.totalLinks.toLocaleString(), icon: LinkIcon, color: "text-green-500" },
  ];

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-foreground/70">Overview of your platform's key metrics and activities.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div key={index} variants={itemVariants}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-foreground/60">More details coming soon</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions on your platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/60">Detailed activity logs will appear here.</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Perform common administrative tasks.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-foreground/60">Buttons for quick actions like approving withdrawals or sending announcements will be added here.</p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
} 