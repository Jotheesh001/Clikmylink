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
import { Button } from "@/components/ui/button";
import Menu from 'lucide-react/dist/esm/icons/menu';
import Edit2Icon from 'lucide-react/dist/esm/icons/edit-2';
import TrashIcon from 'lucide-react/dist/esm/icons/trash';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import Link from "next/link";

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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [userStats, setUserStats] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [userToDelete, setUserToDelete] = useState<any>(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const adminRes = await fetch("/api/admin/users");
      if (adminRes.ok) {
        const adminData = await adminRes.json();
        setUsers(adminData.users || []);
        // Fetch stats for each user in parallel
        const statsResults = await Promise.all(
          (adminData.users || []).map(async (user: any) => {
            try {
              const statsRes = await fetch(`/api/admin/users/${user._id}/stats`);
              if (statsRes.ok) {
                const statsData = await statsRes.json();
                return { userId: user._id, stats: statsData };
              }
            } catch {}
            return { userId: user._id, stats: null };
          })
        );
        // Build a map of userId -> stats
        const statsMap: Record<string, any> = {};
        statsResults.forEach(({ userId, stats }) => {
          statsMap[userId] = stats;
        });
        setUserStats(statsMap);
      } else {
         // Handle error case if needed
         setUsers([]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch users: ${error.message}`,
        variant: "destructive",
      });
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // Removed automatic polling
    // const interval = setInterval(fetchUsers, 10000); // Poll every 10 seconds
    // return () => clearInterval(interval);
  }, [toast]);

  const handleDelete = async () => {
    if (!userToDelete) return;

    try {
      const response = await fetch(`/api/admin/users/${userToDelete._id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete user');
      }

      toast({
        title: "User Deleted",
        description: `User ${userToDelete.name} has been successfully deleted.`,
      });
      
      fetchUsers(); // Refresh the user list
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUserToDelete(null);
    }
  }

  return (
    <>
      <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user
              account and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Yes, delete user
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <motion.div
        className="space-y-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <h1 className="text-3xl font-bold mb-2">User Management</h1>
          <p className="text-foreground/70">View and manage all registered users on your platform.</p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <CardTitle>All Users</CardTitle>
                <CardDescription>A comprehensive list of user accounts.</CardDescription>
              </div>
              <Button onClick={fetchUsers} variant="outline" disabled={isLoading}>
                {isLoading ? "Refreshing..." : "Refresh"}
              </Button>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <p className="ml-4 text-lg">Loading users...</p>
                </div>
              ) : users.length === 0 ? (
                <p className="text-center text-foreground/60">No users found.</p>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Earnings</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Joined Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user._id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>{user.role}</TableCell>
                          <TableCell className="px-4 py-2 text-right">
                            ${userStats[user._id]?.totalEarnings?.toFixed(2) ?? (user.earnings ?? 0).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            ${userStats[user._id]?.availableBalance?.toFixed(2) ?? (user.balance ?? 0).toFixed(2)}
                          </TableCell>
                          <TableCell>{format(new Date(user.createdAt), "PPP")}</TableCell>
                          <TableCell>
                            <Badge variant={user.isEmailVerified ? "default" : "destructive"}>
                              {user.isEmailVerified ? "Verified" : "Unverified"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <Menu className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <Link href={`/admin-panel/users/${user._id}/edit`}>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Edit2Icon className="mr-2 h-4 w-4" />
                                    <span>Edit</span>
                                  </DropdownMenuItem>
                                </Link>
                                <DropdownMenuItem onClick={() => setUserToDelete(user)} className="text-red-600">
                                  <TrashIcon className="mr-2 h-4 w-4" />
                                  <span>Delete</span>
                                </DropdownMenuItem>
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
    </>
  );
} 