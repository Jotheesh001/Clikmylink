"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  DollarSign,
  CreditCard,
  BarChart3,
  Calendar
} from "lucide-react";
import { TrendingUp, Download } from "lucide-react/dist/esm/icons/index.js";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";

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

// Mock earnings and withdrawal data
const earningsData = {
  totalEarned: 247.85,
  availableBalance: 189.45,
  pendingPayout: 58.40,
  minimumPayout: 5.00,
  thisMonthEarnings: 67.20,
  lastMonthEarnings: 89.15
};

const withdrawalHistory = [
  {
    id: 1,
    amount: 125.50,
    method: "PayPal",
    status: "completed",
    requestedAt: "2025-01-15T10:30:00Z",
    processedAt: "2025-01-16T14:22:00Z",
    transactionId: "TXN123456789"
  },
  {
    id: 2,
    amount: 89.75,
    method: "Bank Transfer",
    status: "completed",
    requestedAt: "2025-01-08T09:15:00Z",
    processedAt: "2025-01-10T11:45:00Z",
    transactionId: "TXN987654321"
  },
  {
    id: 3,
    amount: 58.40,
    method: "PayPal",
    status: "pending",
    requestedAt: "2025-01-20T16:20:00Z",
    processedAt: null,
    transactionId: "TXN456789123"
  },
  {
    id: 4,
    amount: 45.20,
    method: "Cryptocurrency",
    status: "processing",
    requestedAt: "2025-01-18T12:00:00Z",
    processedAt: null,
    transactionId: "TXN789123456"
  }
];

const paymentMethods = [
  { id: "bhim_upi", name: "BHIM UPI", icon: "🇮🇳", minAmount: 5, processingTime: "1-2 business days", forIndiansOnly: true },
  { id: "bank_transfer", name: "Bank Transfer", icon: "🏦", minAmount: 10, processingTime: "3-5 business days" },
  { id: "crypto", name: "Cryptocurrency", icon: "₿", minAmount: 20, processingTime: "24 hours" }
];

export default function WithdrawPage() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const USD_TO_INR = 86.826; // You can update this rate or fetch live
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentDetails, setPaymentDetails] = useState({
    upiId: "",
    bankDetails: {
      accountNumber: "",
      ifscCode: "",
      accountHolderName: "",
      bankName: ""
    },
    cryptoDetails: {
      address: "",
      coin: ""
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [userBalance, setUserBalance] = useState(0);
  const [pendingPayout, setPendingPayout] = useState(0);
  const [withdrawn, setWithdrawn] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [amountError, setAmountError] = useState("");
  const [stats, setStats] = useState({ totalEarnings: 0 });
  const [lastSyncedBalance, setLastSyncedBalance] = useState<number | null>(null);

  // Fetch user's withdrawals and balance
  const fetchData = async () => {
    if (!session?.user) {
      setIsLoading(false);
      return;
    }
    try {
      // Fetch real-time stats from dashboard-data API
      const statsRes = await fetch('/api/dashboard-data', { credentials: 'include' });
      let statsData = { balance: 0, earnings: 0 };
      if (statsRes.ok) {
        statsData = await statsRes.json();
      }
      setUserBalance(statsData.balance || 0);
      setTotalEarned(statsData.earnings || 0);

      // Fetch withdrawals
      const withdrawalsRes = await fetch('/api/withdrawals', { credentials: 'include' });
      let withdrawalsData = { withdrawals: [] };
      if (withdrawalsRes.ok) {
        withdrawalsData = await withdrawalsRes.json();
      }
      setWithdrawals(withdrawalsData.withdrawals || []);

      // Calculate withdrawn and pending payout
      const totalWithdrawn = (withdrawalsData.withdrawals || [])
        .filter((w: any) => w.status === 'completed')
        .reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
      setWithdrawn(totalWithdrawn);
      const totalPending = (withdrawalsData.withdrawals || [])
        .filter((w: any) => w.status === 'pending' || w.status === 'processing')
        .reduce((sum: number, w: any) => sum + (w.amount || 0), 0);
      setPendingPayout(totalPending);

    } catch (error) {
      setIsLoading(false);
      toast({
        title: "Error",
        description: (error as Error).message || "Failed to load withdrawal data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    if (session?.user) {
      fetchData();
    }
  }, [session]);

  // Poll for updates every 10 seconds
  useEffect(() => {
    if (!session?.user) return;

    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [session]);

  useEffect(() => {
    if (withdrawAmount && !isNaN(Number(withdrawAmount))) {
      setConvertedAmount(Number(withdrawAmount) * USD_TO_INR);
    } else {
      setConvertedAmount(null);
    }
  }, [withdrawAmount]);

  useEffect(() => {
    let error = "";
    const amount = parseFloat(withdrawAmount);
    const selectedMethod = paymentMethods.find(m => m.id === paymentMethod) || paymentMethods[0];
    if (withdrawAmount) {
      if (amount < selectedMethod.minAmount) {
        error = `Minimum withdrawal for ${selectedMethod.name} is $${selectedMethod.minAmount.toFixed(2)}`;
      } else if (amount > userBalance) {
        error = "Insufficient balance.";
      }
    }
    setAmountError(error);
  }, [withdrawAmount, paymentMethod, userBalance]);

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(withdrawAmount);
    const selectedMethod = paymentMethods.find(m => m.id === paymentMethod);
    
    if (!selectedMethod) {
      toast({
        title: "Error",
        description: "Please select a payment method.",
        variant: "destructive"
      });
      return;
    }
    
    if (amount < selectedMethod.minAmount) {
      toast({
        title: "Error",
        description: `Minimum withdrawal amount for ${selectedMethod.name} is $${selectedMethod.minAmount}.`,
        variant: "destructive"
      });
      return;
    }
    
    if (amount > userBalance) {
      toast({
        title: "Error",
        description: "Withdrawal amount exceeds available balance.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          paymentMethod,
          paymentDetails
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process withdrawal');
      }

      // Immediately fetch updated data
      await fetchData();
      
      toast({
        title: "Success",
        description: `Your withdrawal of $${amount.toFixed(2)} has been submitted for processing.`,
      });
      
      // Reset form
      setWithdrawAmount("");
      setPaymentMethod("");
      setPaymentDetails({
        upiId: "",
        bankDetails: {
          accountNumber: "",
          ifscCode: "",
          accountHolderName: "",
          bankName: ""
        },
        cryptoDetails: {
          address: "",
          coin: ""
        }
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to process withdrawal",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <DollarSign className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Calendar className="h-4 w-4 text-yellow-500" />;
      case "processing":
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case "failed":
        return <DollarSign className="h-4 w-4 text-red-500" />;
      default:
        return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      completed: "default",
      pending: "secondary",
      processing: "outline",
      failed: "destructive"
    };
    
    return (
      <Badge variant={variants[status] || "secondary"} className="capitalize">
        {status}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <motion.div
      className="space-y-6 max-w-6xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2">Withdraw Earnings</h1>
        <p className="text-foreground/70">
          Request payouts and manage your earnings
        </p>
      </motion.div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Earnings Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Available Balance",
                value: `$${userBalance.toFixed(2)}`,
                description: "Ready for withdrawal",
                icon: CreditCard,
                color: "text-green-500"
              },
              {
                title: "Pending Payout",
                value: `$${pendingPayout.toFixed(2)}`,
                description: "Being processed",
                icon: Calendar,
                color: "text-yellow-500"
              },
              {
                title: "Total Withdrawn",
                value: `$${withdrawn.toFixed(2)}`,
                description: "All-time withdrawn amount",
                icon: DollarSign,
                color: "text-blue-500"
              },
              {
                title: "Total Earned",
                value: `$${totalEarned.toFixed(2)}`,
                description: "All-time earnings",
                icon: TrendingUp,
                color: "text-purple-500"
              }
            ].map((stat, index) => (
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
                    <p className="text-xs text-foreground/60">{stat.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Withdrawal Form */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    Request Withdrawal
                  </CardTitle>
                  <CardDescription>
                    Minimum withdrawal: ${paymentMethods[0].minAmount.toFixed(2)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleWithdrawal} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Withdrawal Amount</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/40" />
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          min={paymentMethods[0].minAmount}
                          max={userBalance}
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="pl-9"
                          placeholder="0.00"
                          required
                        />
                      </div>
                      <div className="flex justify-between text-sm text-foreground/60">
                        <span>Available: ${userBalance.toFixed(2)}</span>
                        <button
                          type="button"
                          onClick={() => setWithdrawAmount(userBalance.toString())}
                          className="text-primary hover:underline"
                        >
                          Withdraw All
                        </button>
                      </div>
                      {amountError && (
                        <div className="text-red-500 text-xs mt-1">{amountError}</div>
                      )}
                    </div>

                    {/* Real-time currency conversion box */}
                    {convertedAmount !== null && (
                      <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg text-center">
                        <span className="text-lg font-semibold">{withdrawAmount} dollars = {convertedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })} INR</span>
                        <div className="text-sm text-foreground/70 mt-1">This amount will be withdrawn.</div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="method">Payment Method</Label>
                      <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentMethods.map((method) => (
                            <SelectItem key={method.id} value={method.id}>
                              <div className="flex items-center gap-2">
                                <span>{method.icon}</span>
                                <span>{method.name}</span>
                                {method.forIndiansOnly && (
                                  <span className="text-xs text-foreground/60">(India Only)</span>
                                )}
                                <span className="text-xs text-foreground/60">
                                  (Min: ${method.minAmount})
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {paymentMethod && (
                        <p className="text-xs text-foreground/60">
                          Processing time: {paymentMethods.find(m => m.id === paymentMethod)?.processingTime}
                        </p>
                      )}
                    </div>

                    {paymentMethod === "bank_transfer" && (
                      <div className="space-y-4">
                        <Input
                          placeholder="Account Holder Name"
                          value={paymentDetails.bankDetails.accountHolderName}
                          onChange={(e) => setPaymentDetails(prev => ({
                            ...prev,
                            bankDetails: { ...prev.bankDetails, accountHolderName: e.target.value }
                          }))}
                          required
                        />
                        <Input
                          placeholder="Bank Name"
                          value={paymentDetails.bankDetails.bankName}
                          onChange={(e) => setPaymentDetails(prev => ({
                            ...prev,
                            bankDetails: { ...prev.bankDetails, bankName: e.target.value }
                          }))}
                          required
                        />
                        <Input
                          placeholder="Account Number"
                          value={paymentDetails.bankDetails.accountNumber}
                          onChange={(e) => setPaymentDetails(prev => ({
                            ...prev,
                            bankDetails: { ...prev.bankDetails, accountNumber: e.target.value }
                          }))}
                          required
                        />
                        <Input
                          placeholder="IFSC Code"
                          value={paymentDetails.bankDetails.ifscCode}
                          onChange={(e) => setPaymentDetails(prev => ({
                            ...prev,
                            bankDetails: { ...prev.bankDetails, ifscCode: e.target.value }
                          }))}
                          required
                        />
                      </div>
                    )}

                    {paymentMethod === "crypto" && (
                      <div className="space-y-4">
                        <Select
                          value={paymentDetails.cryptoDetails.coin}
                          onValueChange={(value) => setPaymentDetails(prev => ({
                            ...prev,
                            cryptoDetails: { ...prev.cryptoDetails, coin: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select cryptocurrency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                            <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                            <SelectItem value="USDT">Tether (USDT)</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Wallet Address"
                          value={paymentDetails.cryptoDetails.address}
                          onChange={(e) => setPaymentDetails(prev => ({
                            ...prev,
                            cryptoDetails: { ...prev.cryptoDetails, address: e.target.value }
                          }))}
                          required
                        />
                        <p className="text-xs text-foreground/60">
                          Please double-check your wallet address before submitting
                        </p>
                      </div>
                    )}

                    {paymentMethod === "bhim_upi" && (
                      <div className="space-y-4">
                        <Input
                          placeholder="Enter your UPI ID"
                          value={paymentDetails.upiId}
                          onChange={(e) =>
                            setPaymentDetails((prev) => ({
                              ...prev,
                              upiId: e.target.value,
                            }))
                          }
                          required
                        />
                        <p className="text-xs text-foreground/60">
                          Please enter your valid UPI ID (e.g., username@bank).
                        </p>
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting || !withdrawAmount || !paymentMethod || !!amountError}
                      variant="gradient"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <DollarSign className="h-4 w-4 mr-2" />
                          Request Withdrawal
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            {/* Payment Methods Info */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>
                    Available withdrawal options and their details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {paymentMethods.map((method) => (
                    <div key={method.id} className="p-4 border border-border/50 rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{method.icon}</span>
                        <div>
                          <h3 className="font-medium">{method.name}</h3>
                          <p className="text-sm text-foreground/60">
                            Min: ${method.minAmount} • {method.processingTime}
                          </p>
                        </div>
                      </div>
                      <div className="text-sm text-foreground/70">
                        {method.id === "paypal" && "Fast and secure payments to your PayPal account."}
                        {method.id === "bank_transfer" && "Direct transfer to your bank account."}
                        {method.id === "crypto" && "Payments in Bitcoin or other cryptocurrencies."}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Withdrawal History */}
          <motion.div variants={itemVariants}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Withdrawal History</CardTitle>
                  <CardDescription>
                    Track your past withdrawal requests and their status
                  </CardDescription>
                </div>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Requested</TableHead>
                        <TableHead>Processed</TableHead>
                        <TableHead>Transaction ID</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {withdrawals.map((withdrawal) => (
                        <TableRow key={withdrawal._id}>
                          <TableCell className="font-medium">
                            ${withdrawal.amount.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span>
                                {(() => {
                                  const method = paymentMethods.find(method => 
                                    withdrawal.paymentMethod === method.id
                                  );
                                  return method?.icon || "💳";
                                })()}
                              </span>
                              {paymentMethods.find(method => method.id === withdrawal.paymentMethod)?.name || withdrawal.paymentMethod}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(withdrawal.status)}
                              {getStatusBadge(withdrawal.status)}
                            </div>
                          </TableCell>
                          <TableCell className="text-foreground/60">
                            {formatDate(withdrawal.createdAt)}
                          </TableCell>
                          <TableCell className="text-foreground/60">
                            {withdrawal.updatedAt && withdrawal.status === 'completed' 
                              ? formatDate(withdrawal.updatedAt) 
                              : "-"}
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {withdrawal._id}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}