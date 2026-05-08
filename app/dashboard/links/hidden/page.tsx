"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import EyeOff from 'lucide-react/dist/esm/icons/eye-off';
import Eye from 'lucide-react/dist/esm/icons/eye';
import Search from 'lucide-react/dist/esm/icons/search';
import Copy from 'lucide-react/dist/esm/icons/copy';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import MoreHorizontalIcon from 'lucide-react/dist/esm/icons/more-horizontal';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

interface Link {
  _id: string;
  originalUrl: string;
  shortUrl: string;
  alias?: string;
  title?: string;
  clicks: number;
  earnings: number;
  createdAt: string;
  lastClicked?: string;
  status: string;
  isHidden: boolean;
  tags: string[];
  cpm: number;
  hiddenAt?: string;
  hiddenReason?: string;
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

export default function HiddenLinksPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState<Link[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0,
    totalEarnings: 0,
    hiddenLinks: 0
  });

  const fetchLinks = async () => {
    try {
      const response = await fetch(`/api/links?hidden=true&search=${searchTerm}`);
      if (!response.ok) throw new Error('Failed to fetch links');
      const data = await response.json();
      setLinks(data.links);
      setStats(data.stats);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch hidden links",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [searchTerm]);

  const showLink = async (id: string) => {
    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: false })
      });

      if (!response.ok) throw new Error('Failed to update link');
      
      setLinks(links.filter(link => link._id !== id));
      toast({
        title: "Link Restored",
        description: "The link is now visible in your main links list.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to restore link",
        variant: "destructive"
      });
    }
  };

  const deleteLink = async (id: string) => {
    try {
      const response = await fetch(`/api/links/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete link');
      
      setLinks(links.filter(link => link._id !== id));
      toast({
        title: "Link Deleted",
        description: "The hidden link has been permanently deleted.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(dateString);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(`https://${text}`);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6 max-w-7xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/dashboard/links">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to All Links
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <EyeOff className="h-8 w-8 text-orange-500" />
            Hidden Links
          </h1>
          <p className="text-foreground/70">
            Manage your hidden and private links
          </p>
        </div>
      </motion.div>

      {/* Stats Card */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Hidden Links Overview</CardTitle>
            <CardDescription>
              Statistics for your hidden links
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-500">{stats.hiddenLinks}</div>
                <div className="text-sm text-foreground/60">Hidden Links</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{stats.totalClicks.toLocaleString()}</div>
                <div className="text-sm text-foreground/60">Total Clicks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  ${stats.totalEarnings.toFixed(2)}
                </div>
                <div className="text-sm text-foreground/60">Total Earnings</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  ${stats.totalClicks > 0 ? ((stats.totalEarnings / stats.totalClicks) * 1000).toFixed(2) : '0.00'}
                </div>
                <div className="text-sm text-foreground/60">Average CPM</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Hidden Links Table */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Hidden Links</CardTitle>
            <CardDescription>
              Links that are hidden from your main dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/40" />
                <Input
                  placeholder="Search hidden links..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {links.length === 0 ? (
              <div className="text-center py-12">
                <Eye className="h-12 w-12 text-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Hidden Links</h3>
                <p className="text-foreground/60 mb-4">
                  {searchTerm ? "No hidden links match your search." : "You don't have any hidden links yet."}
                </p>
                <Link href="/dashboard/links">
                  <Button variant="outline">
                    View All Links
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Link Details</TableHead>
                      <TableHead>Short URL</TableHead>
                      <TableHead className="text-right">Clicks</TableHead>
                      <TableHead className="text-right">Earnings</TableHead>
                      <TableHead className="text-right">Hidden Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {links.map((link) => (
                      <TableRow key={link._id} className="opacity-75">
                        <TableCell className="max-w-xs">
                          <div className="space-y-1">
                            <div className="font-medium truncate flex items-center gap-2" title={link.title}>
                              <Eye className="h-4 w-4 text-orange-500" />
                              {link.title}
                            </div>
                            <div className="text-sm text-foreground/60 truncate" title={link.originalUrl}>
                              {link.originalUrl}
                            </div>
                            <div className="flex gap-1 flex-wrap">
                              {link.tags.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              <Badge variant="outline" className="text-xs text-orange-600">
                                Hidden
                              </Badge>
                            </div>
                            {link.hiddenReason && (
                              <div className="text-xs text-foreground/50 italic">
                                Reason: {link.hiddenReason}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-sm">{link.shortUrl || 'N/A'}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => copyToClipboard(link.shortUrl)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-medium">{(link.clicks || 0).toLocaleString()}</div>
                          <div className="text-xs text-foreground/60">
                            Last: {link.lastClicked ? formatTimeAgo(link.lastClicked) : 'Never'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="font-medium text-green-600">
                            ${(link.earnings || 0).toFixed(2)}
                          </div>
                          <div className="text-xs text-foreground/60">
                            ${link.cpm || 6.00} CPM
                          </div>
                        </TableCell>
                        <TableCell className="text-right text-foreground/60">
                          <div>{link.hiddenAt ? formatDate(link.hiddenAt) : 'N/A'}</div>
                          <div className="text-xs">
                            {link.hiddenAt ? formatTimeAgo(link.hiddenAt) : 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                <MoreHorizontalIcon className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => showLink(link._id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Show Link
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyToClipboard(link.shortUrl)}>
                                <Copy className="h-4 w-4 mr-2" />
                                Copy Link
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Visit Link
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => deleteLink(link._id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Permanently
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
  );
}