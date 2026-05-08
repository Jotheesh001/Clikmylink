"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const statusOptions = [
  { value: "open", label: "Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];
const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

export default function AdminSupportTicketsPage() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [reply, setReply] = useState<{ [id: string]: string }>({});

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/support-tickets");
      const data = await res.json();
      setTickets(data.tickets || []);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/support-tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
        credentials: "include",
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast({ title: "Success", description: `Status updated to ${status}` });
      fetchTickets();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleReply = async (id: string) => {
    try {
      const res = await fetch("/api/admin/support-tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, adminMessage: reply[id] }),
        credentials: "include",
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast({ title: "Success", description: "Reply sent." });
      setReply((r) => ({ ...r, [id]: "" }));
      fetchTickets();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const filteredTickets = tickets.filter(ticket =>
    (!statusFilter || ticket.status === statusFilter) &&
    (!priorityFilter || ticket.priority === priorityFilter) &&
    (!categoryFilter || ticket.category === categoryFilter)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Support Tickets</CardTitle>
          <CardDescription>Manage and respond to user support requests.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Select value={statusFilter || undefined} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={priorityFilter || undefined} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                {priorityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <input
              className="input w-40 border rounded px-2 py-1"
              placeholder="Category"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            />
          </div>
          {isLoading ? (
            <div className="py-8 text-center">Loading...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-8 text-center">No tickets found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border">
                <thead>
                  <tr>
                    <th className="p-2 border">Subject</th>
                    <th className="p-2 border">User</th>
                    <th className="p-2 border">Category</th>
                    <th className="p-2 border">Priority</th>
                    <th className="p-2 border">Status</th>
                    <th className="p-2 border">Created</th>
                    <th className="p-2 border">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTickets.map(ticket => (
                    <tr key={ticket._id}>
                      <td className="p-2 border font-medium">{ticket.subject}</td>
                      <td className="p-2 border">{ticket.userId}</td>
                      <td className="p-2 border">{ticket.category}</td>
                      <td className="p-2 border"><Badge>{ticket.priority}</Badge></td>
                      <td className="p-2 border"><Badge>{ticket.status}</Badge></td>
                      <td className="p-2 border">{new Date(ticket.createdAt).toLocaleString()}</td>
                      <td className="p-2 border space-y-2">
                        <Select value={ticket.status} onValueChange={val => handleStatusChange(ticket._id, val)}>
                          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {statusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <div className="mt-2">
                          <Textarea
                            placeholder="Reply to user..."
                            value={reply[ticket._id] || ""}
                            onChange={e => setReply(r => ({ ...r, [ticket._id]: e.target.value }))}
                            rows={2}
                          />
                          <Button
                            className="mt-1"
                            size="sm"
                            onClick={() => handleReply(ticket._id)}
                            disabled={!reply[ticket._id]}
                          >Send Reply</Button>
                        </div>
                        {ticket.responses && ticket.responses.length > 0 && (
                          <div className="mt-2 text-xs text-muted-foreground">
                            Replies:
                            <ul>
                              {ticket.responses.map((resp: any, idx: number) => (
                                <li key={idx} className="mb-1">{resp.message} <span className="text-foreground/40">({new Date(resp.createdAt).toLocaleString()})</span></li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 