"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LifeBuoy,
  Mail,
  Phone,
  Calendar,
  LifeBuoy as LifeBuoyFallback,
  Lock,
  DollarSign,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

const categories = [
  { value: "general", label: "General Question" },
  { value: "technical", label: "Technical Issue" },
  { value: "billing", label: "Billing & Payments" },
  { value: "account", label: "Account Issues" },
  { value: "feature", label: "Feature Request" },
  { value: "bug", label: "Bug Report" }
];

const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" }
];

export default function SupportPage() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    priority: "medium",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/support-tickets");
      const data = await res.json();
      setTickets(data.tickets || []);
    } catch (error) {
      setTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject || !formData.category || !formData.message) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit ticket");
      toast({
        title: "Support Ticket Created",
        description: "Your support ticket has been submitted. We'll get back to you soon!",
      });
      setFormData({ subject: "", category: "", priority: "medium", message: "" });
      fetchTickets();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to submit support ticket.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <LifeBuoy className="h-4 w-4 text-green-500" />;
      case "in_progress":
        return <Calendar className="h-4 w-4 text-blue-500" />;
      case "open":
        return <Lock className="h-4 w-4 text-orange-500" />;
      default:
        return <Lock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      resolved: "default",
      in_progress: "secondary",
      open: "outline",
      closed: "destructive"
    };
    return (
      <Badge variant={variants[status] || "secondary"} className="capitalize">
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      low: "text-green-600 bg-green-100",
      medium: "text-yellow-600 bg-yellow-100",
      high: "text-orange-600 bg-orange-100",
      urgent: "text-red-600 bg-red-100"
    };
    return (
      <Badge className={`capitalize ${colors[priority] || colors.medium}`}>
        {priority}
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

  const handleUserReply = async () => {
    if (!replyMessage.trim() || !selectedTicket) return;
    setIsReplying(true);
    try {
      const res = await fetch("/api/support-tickets/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedTicket._id, message: replyMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reply");
      toast({ title: "Reply Sent", description: "Your reply has been added to the ticket." });
      setReplyMessage("");
      fetchTickets();
      // Refresh selected ticket
      setSelectedTicket((prev: any) => prev ? { ...prev, responses: [...(prev.responses || []), { message: replyMessage, createdAt: new Date().toISOString(), responderId: null }] } : prev);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to send reply.", variant: "destructive" });
    } finally {
      setIsReplying(false);
    }
  };

  return (
    <motion.div
      className="space-y-6 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2">Support Center</h1>
        <p className="text-foreground/70">
          Get help with your account, report issues, or ask questions
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Support Form */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LifeBuoy className="h-5 w-5 text-primary" />
                Create Support Ticket
              </CardTitle>
              <CardDescription>
                Describe your issue and we'll help you resolve it
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value) => setFormData({ ...formData, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {priorities.map((priority) => (
                          <SelectItem key={priority.value} value={priority.value}>
                            {priority.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Please provide detailed information about your issue..."
                    rows={6}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                  variant="gradient"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Submit Ticket
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Contact Information */}
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Contact Methods */}
          <Card>
            <CardHeader>
              <CardTitle>Other Ways to Reach Us</CardTitle>
              <CardDescription>
                Alternative contact methods for urgent issues
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Email Support</p>
                  <p className="text-sm text-foreground/60">support@clipmy.link</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Live Chat</p>
                  <p className="text-sm text-foreground/60">Available 9 AM - 6 PM EST</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Phone Support</p>
                  <p className="text-sm text-foreground/60">+1 (555) 123-4567</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Response Times */}
          <Card>
            <CardHeader>
              <CardTitle>Expected Response Times</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Low Priority</span>
                <Badge variant="outline">2-3 business days</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Medium Priority</span>
                <Badge variant="outline">1-2 business days</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">High Priority</span>
                <Badge variant="outline">4-8 hours</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Urgent</span>
                <Badge variant="outline">1-2 hours</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Tickets */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Your Recent Tickets</CardTitle>
            <CardDescription>
              Track the status of your support requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading...</div>
            ) : tickets.length > 0 ? (
              <div className="space-y-4">
                {tickets.map((ticket) => (
                  <div
                    key={ticket._id}
                    className="flex items-center justify-between p-4 border border-border/50 rounded-lg hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <div className="flex items-center gap-4">
                      {getStatusIcon(ticket.status)}
                      <div>
                        <h3 className="font-medium">{ticket.subject}</h3>
                        <p className="text-sm text-foreground/60">
                          {ticket._id} • Created {formatDate(ticket.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getPriorityBadge(ticket.priority)}
                      {getStatusBadge(ticket.status)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <LifeBuoy className="h-12 w-12 text-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Support Tickets</h3>
                <p className="text-foreground/60">
                  You haven't submitted any support tickets yet.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* FAQ Section */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-b border-border/20 pb-4">
                <h3 className="font-medium mb-2">How do I withdraw my earnings?</h3>
                <p className="text-sm text-foreground/70">
                  Go to the Withdraw page in your dashboard, select your payment method, and request a withdrawal. Minimum payout is $5.
                </p>
              </div>
              
              <div className="border-b border-border/20 pb-4">
                <h3 className="font-medium mb-2">Why aren't my link clicks being tracked?</h3>
                <p className="text-sm text-foreground/70">
                  Make sure you're using the correct short URL and that JavaScript is enabled. Bot clicks are filtered out automatically.
                </p>
              </div>
              
              <div className="border-b border-border/20 pb-4">
                <h3 className="font-medium mb-2">How can I increase my CPM rates?</h3>
                <p className="text-sm text-foreground/70">
                  Focus on getting traffic from tier-1 countries (US, UK, Canada, Australia) as they have higher CPM rates.
                </p>
              </div>
              
              <div>
                <h3 className="font-medium mb-2">When do I get paid?</h3>
                <p className="text-sm text-foreground/70">
                  Payments are processed weekly on Fridays. You'll receive your earnings within 1-3 business days depending on your payment method.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Ticket Detail Modal */}
      <Dialog open={!!selectedTicket} onOpenChange={open => { if (!open) setSelectedTicket(null); }}>
        <DialogContent className="max-w-lg">
          {selectedTicket && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedTicket.subject}</DialogTitle>
                <DialogDescription asChild>
                  <div>
                    <div className="flex items-center gap-2 mt-2">
                      {getPriorityBadge(selectedTicket.priority)}
                      {getStatusBadge(selectedTicket.status)}
                    </div>
                    <div className="text-xs text-foreground/60 mt-1">
                      Ticket ID: {selectedTicket._id}<br />
                      Created: {formatDate(selectedTicket.createdAt)}
                    </div>
                  </div>
                </DialogDescription>
              </DialogHeader>
              <div className="my-4">
                <div className="mb-2 text-sm font-semibold">Your Message:</div>
                <div className="bg-muted/50 rounded p-3 text-sm whitespace-pre-line">{selectedTicket.message}</div>
              </div>
              {selectedTicket.responses && selectedTicket.responses.length > 0 && (
                <div className="mb-4">
                  <div className="mb-2 text-sm font-semibold">Replies:</div>
                  <div className="space-y-2">
                    {selectedTicket.responses.map((resp: any, idx: number) => (
                      <div key={idx} className="bg-muted/30 rounded p-2 text-sm">
                        {resp.message}
                        <div className="text-xs text-foreground/40 mt-1">{formatDate(resp.createdAt)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {(selectedTicket.status === "open" || selectedTicket.status === "in_progress") && (
                <div className="mt-4">
                  <div className="mb-2 text-sm font-semibold">Add a Reply:</div>
                  <Textarea
                    value={replyMessage}
                    onChange={e => setReplyMessage(e.target.value)}
                    placeholder="Type your reply..."
                    rows={3}
                  />
                  <DialogFooter className="mt-2">
                    <Button
                      onClick={handleUserReply}
                      disabled={isReplying || !replyMessage.trim()}
                      variant="gradient"
                    >
                      {isReplying ? "Sending..." : "Send Reply"}
                    </Button>
                  </DialogFooter>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}