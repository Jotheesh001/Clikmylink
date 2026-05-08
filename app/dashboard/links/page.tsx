"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Calendar from 'lucide-react/dist/esm/icons/calendar';
import Copy from 'lucide-react/dist/esm/icons/copy';
import Edit from 'lucide-react/dist/esm/icons/edit';
import Eye from 'lucide-react/dist/esm/icons/eye';
import LinkIcon from 'lucide-react/dist/esm/icons/link';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import Search from 'lucide-react/dist/esm/icons/search';
import Filter from 'lucide-react/dist/esm/icons/filter';
import Plus from 'lucide-react/dist/esm/icons/plus';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off';
import QrCode from 'lucide-react/dist/esm/icons/qr-code';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import MoreHorizontalIcon from 'lucide-react/dist/esm/icons/more-horizontal';
import Download from 'lucide-react/dist/esm/icons/download';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export default function LinksPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState<Link[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLinks: 0,
    totalClicks: 0,
    totalEarnings: 0,
    hiddenLinks: 0
  });
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    currentPage: 1,
    perPage: 10
  });
  const [origin, setOrigin] = useState("");

  // Use the production domain for short URLs
  const domain = process.env.NEXT_PUBLIC_APP_URL || 'https://clipmy.link';

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const fetchLinks = async () => {
    try {
      const response = await fetch(
        `/api/links?page=${currentPage}&search=${searchTerm}&sortBy=${sortBy}&filterStatus=${filterStatus}`
      );
      if (!response.ok) throw new Error('Failed to fetch links');
      const data = await response.json();
      setLinks(data.links);
      setStats(data.stats);
      setPagination(data.pagination);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch links",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [currentPage, searchTerm, sortBy, filterStatus]);

  // Listen for link-created event
  useEffect(() => {
    const handleLinkCreated = () => {
      setCurrentPage(1); // Always go to page 1 after a new link is created
      fetchLinks();
    };
    window.addEventListener('link-created', handleLinkCreated);
    return () => window.removeEventListener('link-created', handleLinkCreated);
  }, []);

  const toggleVisibility = async (id: string) => {
    try {
      const link = links.find(l => l._id === id);
      if (!link) {
        toast({
          title: "Error",
          description: "Link not found",
          variant: "destructive"
        });
        return;
      }
      const response = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !link.isHidden })
      });

      if (!response.ok) throw new Error('Failed to update link');
      
      fetchLinks(); // Refresh the list
      toast({
        title: "Visibility Updated",
        description: "Link visibility has been changed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update link visibility",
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
      
      fetchLinks(); // Refresh the list
      toast({
        title: "Link Deleted",
        description: "The link has been permanently deleted.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete link",
        variant: "destructive"
      });
    }
  };

  const copyToClipboard = (text: string) => {
    const url = text.startsWith('http://') || text.startsWith('https://')
      ? text
      : `https://${text}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard.",
    });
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
          <h1 className="text-3xl font-bold mb-2">Manage Links</h1>
          <p className="text-foreground/70">
            View and manage all your shortened links
          </p>
        </div>
        <Link href="/dashboard/new-link">
          <Button variant="gradient" className="mt-4 md:mt-0" asChild={false}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Link
          </Button>
        </Link>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Links</CardTitle>
            <Plus className={`h-5 w-5 text-blue-500`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalLinks}</div>
            <p className="text-xs text-foreground/60">Active and hidden links</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <TrendingUp className={`h-5 w-5 text-green-500`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicks.toLocaleString()}</div>
            <p className="text-xs text-foreground/60">All time clicks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <TrendingUp className={`h-5 w-5 text-emerald-500`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalEarnings.toFixed(2)}</div>
            <p className="text-xs text-foreground/60">All time earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hidden Links</CardTitle>
            <EyeOff className={`h-5 w-5 text-orange-500`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.hiddenLinks}</div>
            <p className="text-xs text-foreground/60">Currently hidden</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>All Links</CardTitle>
            <CardDescription>
              Manage and track performance of your shortened links
            </CardDescription>
            <Button onClick={fetchLinks} variant="outline" className="mt-2" asChild={false}>Refresh</Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/40" />
                <Input
                  placeholder="Search links, titles, or tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Sort by Created</SelectItem>
                  <SelectItem value="clicks">Sort by Clicks</SelectItem>
                  <SelectItem value="earnings">Sort by Earnings</SelectItem>
                  <SelectItem value="title">Sort by Title</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Links</SelectItem>
                  <SelectItem value="active">Active Only</SelectItem>
                  <SelectItem value="hidden">Hidden Only</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" asChild={false}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>

            {/* Links Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Link Details</TableHead>
                    <TableHead>Short URL</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="text-right">Earnings</TableHead>
                    <TableHead className="text-right">Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {links.map((link) => (
                    <TableRow key={link._id} className={link.isHidden ? "opacity-60" : ""}>
                      <TableCell className="max-w-xs">
                        <div className="space-y-1">
                          <div className="font-medium truncate" title={link.title}>
                            {link.title}
                          </div>
                          <div className="text-sm text-foreground/60 truncate" title={link.originalUrl}>
                            {link.originalUrl}
                          </div>
                          <div className="flex gap-1">
                            {link.tags.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {link.isHidden && (
                              <Badge variant="outline" className="text-xs">
                                <EyeOff className="h-3 w-3 mr-1" />
                                Hidden
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm">{link.shortUrl ? `${domain}/${link.shortUrl}` : 'N/A'}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => copyToClipboard(link.shortUrl ? `${domain}/${link.shortUrl}` : '')}
                            asChild={false}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="font-medium">{(link.clicks || 0).toLocaleString()}</div>
                        <div className="text-xs text-foreground/60">
                          {link.lastClicked ? formatTimeAgo(link.lastClicked) : 'Never'}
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
                        {link.createdAt ? formatDate(link.createdAt) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6" asChild={false}>
                              <MoreHorizontalIcon className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => copyToClipboard(link.shortUrl ? `${domain}/${link.shortUrl}` : '')}>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy Link
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => window.open(`${domain}/${link.shortUrl}`, '_blank')}>
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Visit Link
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleVisibility(link._id)}>
                              {link.isHidden ? (
                                <>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Show Link
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4 mr-2" />
                                  Hide Link
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => deleteLink(link._id)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-foreground/60">
                  Showing {((pagination.currentPage - 1) * pagination.perPage) + 1} to {Math.min(pagination.currentPage * pagination.perPage, pagination.total)} of {pagination.total} links
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    asChild={false}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-8 h-8"
                        asChild={false}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                    disabled={currentPage === pagination.pages}
                    asChild={false}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}