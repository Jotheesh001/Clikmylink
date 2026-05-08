"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Users from 'lucide-react/dist/esm/icons/users';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import { cn } from "@/lib/utils";
// You might need a separate library or custom hook for count-up animation
// import CountUp from 'react-countup'; // Example import

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  description?: string;
}

const SummaryCard = ({
  title,
  value,
  icon: Icon,
  color,
  description,
}: SummaryCardProps) => {
  // Implement count-up animation here if using a library like react-countup
  const displayValue = typeof value === 'number' ? value.toFixed(2) : value;

  return (
    <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
      <Card className={cn("overflow-hidden", color === 'text-blue-500' && 'bg-gradient-to-r from-blue-500 to-blue-600 text-white', color === 'text-green-500' && 'bg-gradient-to-r from-green-500 to-green-600 text-white', color === 'text-purple-500' && 'bg-gradient-to-r from-purple-500 to-purple-600 text-white', color === 'text-orange-500' && 'bg-gradient-to-r from-orange-500 to-orange-600 text-white')}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className={cn("h-4 w-4", color)} /> {/* Icon color applied here */}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{displayValue}</div>
          {description && (
            <p className="text-xs text-white/90">{description}</p> // Description text color
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

interface SummaryCardsProps {
  data: {
    totalViews: number;
    totalEarnings: number;
    referralEarnings: number;
    averageCpm: number;
  };
}

export default function SummaryCards({ data }: SummaryCardsProps) {
  const metrics = [
    {
      title: "Total Views",
      value: data.totalViews,
      icon: Users,
      color: "text-blue-500",
      description: "Total views across all your links.",
    },
    {
      title: "Total Earnings",
      value: data.totalEarnings,
      icon: DollarSign,
      color: "text-green-500",
      description: "Your total earnings to date.",
    },
    {
      title: "Referral Earnings",
      value: data.referralEarnings,
      icon: DollarSign, // Using DollarSign again, replace if you have a different icon
      color: "text-purple-500",
      description: "Earnings from your referrals.",
    },
    {
      title: "Average CPM",
      value: data.averageCpm,
      icon: TrendingUp, // Using TrendingUp, replace if you have a different icon
      color: "text-orange-500",
      description: "Average cost per thousand impressions.",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric) => (
        <SummaryCard key={metric.title} {...metric} />
      ))}
    </div>
  );
} 