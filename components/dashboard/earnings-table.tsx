"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"; // Assuming shadcn/ui table components

interface DailyEarningsData {
  id: number;
  date: string;
  views: number;
  linkEarnings: number;
  dailyCpm: number;
  referralEarnings: number;
}

interface EarningsTableProps {
  data: DailyEarningsData[];
}

export default function EarningsTable({ data }: EarningsTableProps) {
  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible">
      <Card>
        <CardHeader>
          <CardTitle>Daily Earnings Breakdown</CardTitle>
          <CardDescription>Historical data of your daily performance.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Link Earnings</TableHead>
                  <TableHead>Daily CPM</TableHead>
                  <TableHead>Referral Earnings</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length > 0 ? (
                  data.map((row, index) => (
                    <TableRow key={row.id} className={index % 2 === 0 ? 'bg-muted/50' : ''}> {/* Zebra stripes */}
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.views}</TableCell>
                      <TableCell>${row.linkEarnings.toFixed(2)}</TableCell> {/* Currency formatting */}
                      <TableCell>${row.dailyCpm.toFixed(2)}</TableCell> {/* Currency formatting */}
                      <TableCell>${row.referralEarnings.toFixed(2)}</TableCell> {/* Currency formatting */}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No data available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
} 