"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import MoreHorizontalIcon from 'lucide-react/dist/esm/icons/more-horizontal';
import Copy from 'lucide-react/dist/esm/icons/copy';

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

const copyToClipboard = (text: string, toast: any) => {
  navigator.clipboard.writeText(text);
  toast({
    title: "Copied!",
    description: "Payment details copied to clipboard.",
  });
};

const renderPaymentDetails = (withdrawal: any, toast: any) => {
  const { paymentMethod, paymentDetails } = withdrawal;

  if (!paymentDetails) {
    return <span className="text-foreground/60">No details provided</span>;
  }

  let detailsText = "";
  let displayDetails: React.ReactNode;

  switch (paymentMethod) {
    case "bhim_upi":
      detailsText = paymentDetails.upiId || "N/A";
      displayDetails = (
        <div className="flex items-center">
          <span className="font-mono bg-muted p-1 rounded-md text-xs">{detailsText}</span>
        </div>
      );
      break;
    case "bank_transfer":
      const { bankDetails } = paymentDetails;
      if (!bankDetails) return <span className="text-foreground/60">N/A</span>;
      detailsText = `Acc: ${bankDetails.accountNumber}, IFSC: ${bankDetails.ifscCode}, Holder: ${bankDetails.accountHolderName}, Bank: ${bankDetails.bankName}`;
      displayDetails = (
        <div className="text-xs">
          <p><strong>Acc:</strong> {bankDetails.accountNumber}</p>
          <p><strong>IFSC:</strong> {bankDetails.ifscCode}</p>
          <p><strong>Holder:</strong> {bankDetails.accountHolderName}</p>
          <p><strong>Bank:</strong> {bankDetails.bankName}</p>
        </div>
      );
      break;
    case "crypto":
      const { cryptoDetails } = paymentDetails;
      if (!cryptoDetails) return <span className="text-foreground/60">N/A</span>;
      detailsText = `Coin: ${cryptoDetails.coin}, Address: ${cryptoDetails.address}`;
      displayDetails = (
        <div className="flex items-center">
           <span className="font-mono bg-muted p-1 rounded-md text-xs">{`Coin: ${cryptoDetails.coin}, Address: ${cryptoDetails.address}`}</span>
        </div>
      );
      break;
    default:
      return <span className="text-foreground/60">Unknown Method</span>;
  }

  return (
    <div className="flex items-center justify-between">
      {displayDetails}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => copyToClipboard(detailsText, toast)}
        className="ml-2"
      >
        <Copy className="h-4 w-4" />
      </Button>
    </div>
  );
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
    case "completed":
      return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>;
    case "rejected":
      return <Badge variant="destructive" className="bg-red-100 text-red-800">Rejected</Badge>;
    default:
      return <Badge variant="secondary">Unknown</Badge>;
  }
};

const formatDate = (dateString: string) => {
  return format(new Date(dateString), "MMM dd, yyyy HH:mm");
};

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchWithdrawals = async () => {
    try {
      const response = await fetch("/api/admin/withdrawals");
      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }
      const data = await response.json();
      setWithdrawals(data.withdrawals);
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch withdrawals: ${error.message}`,
        variant: "destructive",
      });
      console.error("Failed to fetch withdrawals:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
    const interval = setInterval(fetchWithdrawals, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, [toast]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const response = await fetch("/api/admin/withdrawals", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Error: ${response.statusText}`);
      }

      toast({
        title: "Success",
        description: `Withdrawal status updated to ${status}.`,
      });
      fetchWithdrawals(); // Re-fetch data to update the table
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to update status: ${error.message}`,
        variant: "destructive",
      });
      console.error("Failed to update withdrawal status:", error);
    }
  };

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2">Withdrawal Management</h1>
        <p className="text-foreground/70">Review and process user withdrawal requests.</p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>All Withdrawal Requests</CardTitle>
            <CardDescription>A comprehensive list of user withdrawal requests.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="ml-4 text-lg">Loading withdrawals...</p>
              </div>
            ) : withdrawals.length === 0 ? (
              <p className="text-center text-foreground/60">No withdrawal requests found.</p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>Requested At</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {withdrawals.map((withdrawal) => (
                      <TableRow key={withdrawal._id}>
                        <TableCell>
                          <div className="font-medium">{withdrawal.userId?.name || 'User'}</div>
                          <div className="text-xs text-foreground/70">{withdrawal.userId?.email || 'N/A'}</div>
                        </TableCell>
                        <TableCell className="font-medium">${withdrawal.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{withdrawal.paymentMethod.replace('_', ' ').toUpperCase()}</Badge>
                        </TableCell>
                        <TableCell>{renderPaymentDetails(withdrawal, toast)}</TableCell>
                        <TableCell>{formatDate(withdrawal.createdAt)}</TableCell>
                        <TableCell>{getStatusBadge(withdrawal.status)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontalIcon className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleUpdateStatus(withdrawal._id, "completed")}
                                disabled={withdrawal.status === "completed"}
                              >
                                Mark as Completed
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleUpdateStatus(withdrawal._id, "rejected")}
                                disabled={withdrawal.status === "rejected"}
                              >
                                Mark as Rejected
                              </DropdownMenuItem>
                              {/* Add more actions as needed */}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
} 