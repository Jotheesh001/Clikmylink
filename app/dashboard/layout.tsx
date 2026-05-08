"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { format } from "date-fns";
import Image from "next/image";
import {
  LayoutDashboard,
  User,
  Settings,
  Bell,
  Users,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Link as LinkIcon,
  DollarSign,
  Wrench,
  GitBranch,
  CreditCard,
  LifeBuoy,
  BarChart3,
  Lock,
  Mail,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from "@/components/ui/carousel";
import { useToast } from "@/hooks/use-toast";
import React from "react";
import { Icons } from "@/components/icons";

interface SidebarLink {
  icon: React.ElementType;
  label: string;
  href: string;
  adminOnly?: boolean;
}

const sidebarLinks: SidebarLink[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: LinkIcon, label: "New Shorten Link", href: "/dashboard/new-link" },
  { icon: BarChart3, label: "Statistics", href: "/dashboard/statistics" },
  { icon: DollarSign, label: "Withdraw", href: "/dashboard/withdraw" },
  { icon: Users, label: "Referrals", href: "/dashboard/referrals" },
  { icon: CreditCard, label: "Invoices", href: "/dashboard/invoices" },
];

const settingsLinks = [
  { icon: User, label: "Profile", href: "/dashboard/settings/profile" },
  { icon: Lock, label: "Change Password", href: "/dashboard/settings/password" },
  { icon: Mail, label: "Change Email", href: "/dashboard/settings/email" },
];

const toolsLinks = [
  { icon: LinkIcon, label: "Quick Link", href: "/dashboard/tools/quick-link" },
  { icon: GitBranch, label: "Mass Shrinker", href: "/dashboard/tools/mass-shrinker" },
  { icon: Wrench, label: "Full Page Script", href: "/dashboard/tools/full-page-script" },
  { icon: Wrench, label: "Developers API", href: "/dashboard/tools/api" },
  { icon: Wrench, label: "Bookmarklet", href: "/dashboard/tools/bookmarklet" },
];

const supportLinks: SidebarLink[] = [
  { icon: LifeBuoy, label: "Support", href: "/dashboard/support" },
];

const manageLinks = [
  { icon: User, label: "All Links", href: "/dashboard/links" },
  { icon: Lock, label: "Hidden Links", href: "/dashboard/links/hidden" },
];

interface User {
  id?: string;
  name: string;
  email?: string;
  image?: string;
  role?: string;
  isVerified?: boolean;
  balance?: number;
  createdAt?: Date;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({
    manageLinks: false,
    tools: false,
    settings: false
  });
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const [userBalance, setUserBalance] = useState(0);
  const { toast } = useToast();
  const [profileData, setProfileData] = useState<{ createdAt?: string } | null>(null);

  const user: User = session?.user || {
    name: "BASAVA",
    balance: 2.17,
    createdAt: new Date("2022-12-06"),
  };

  // NOTE: If you see a Mongoose warning about duplicate schema index on {"alias":1},
  // check your Mongoose model definitions. Do not use both 'index: true' in the schema field
  // and also call schema.index({ alias: 1 }) for the same field. Remove one of them to avoid duplicate index creation.

  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(true);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Fetch user balance
  const fetchBalance = async () => {
    try {
      const response = await fetch('/api/user/balance', { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Failed to fetch balance');
      }
      const data = await response.json();
      setUserBalance(data.balance || 0);
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  // Initial balance fetch
  useEffect(() => {
    if (session?.user) {
      fetchBalance();
    }
  }, [session]);

  // Poll for balance updates every 30 seconds
  useEffect(() => {
    if (!session?.user) return;

    const interval = setInterval(fetchBalance, 30000);
    return () => clearInterval(interval);
  }, [session]);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch("/api/admin/announcements", {
        credentials: "include",
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error fetching announcements: ${response.statusText}`);
      }
      
      const data = await response.json();
      setAnnouncements(data.announcements);
    } catch (error: any) {
      console.error("Error fetching announcements:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to load announcements.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingAnnouncements(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [toast]);

  // Fetch notifications
  const fetchNotifications = async () => {
    setIsLoadingNotifications(true);
    try {
      const res = await fetch("/api/notifications");
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount((data.notifications || []).filter((n: any) => !n.read).length);
    } catch (e) {
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  useEffect(() => {
    if (session?.user) fetchNotifications();
  }, [session]);

  // Mark all as read when dropdown opens
  useEffect(() => {
    if (notificationsOpen && unreadCount > 0) {
      fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: null }), // null = mark all as read
      }).then(() => fetchNotifications());
    }
  }, [notificationsOpen]);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/user/profile');
        if (res.ok) {
          const data = await res.json();
          setProfileData({ createdAt: data.createdAt });
        }
      } catch {}
    }
    if (session?.user) fetchProfile();
  }, [session]);

  const toggleMenu = (menu: string) => {
    setOpenMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between h-16 px-6 bg-card text-foreground border-b border-border/50 shadow-md">
        <div className="flex items-center gap-4">
          {/* Conditional Logo/Name */}
          <AnimatePresence mode="wait">
            {isCollapsed ? (
              <motion.div
                key="closed-header-left"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="flex items-center justify-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link h-7 w-7 text-primary"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              </motion.div>
            ) : (
              <motion.div
                key="open-header-left"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="flex items-center gap-2 whitespace-nowrap overflow-hidden"
              >
                <a className="flex items-center gap-2" href="/">
                  <div className="relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link h-7 w-7 text-primary">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    </svg>
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
                  </div>
                  <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600">ClipMyLink</span>
                </a>
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-foreground"
            aria-label={isCollapsed ? "Open sidebar" : "Close sidebar"}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <DropdownMenu onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {isLoadingNotifications ? (
                <div className="flex items-center justify-center py-6">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary mr-2" /> Loading...
                </div>
              ) : notifications.length === 0 ? (
                <DropdownMenuItem>No notifications yet.</DropdownMenuItem>
              ) : (
                notifications.map((n) => (
                  <DropdownMenuItem key={n._id} className={n.read ? '' : 'bg-primary/10'}>
                    <div>
                      <div className="font-medium">{n.title}</div>
                      <div className="text-sm text-muted-foreground">{n.message}</div>
                      <div className="text-xs text-foreground/40 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="text-sm">Available Balance: ${userBalance.toFixed(2)}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full overflow-hidden"
                aria-label="User menu"
              >
                <Avatar>
                  <AvatarImage src={session?.user?.image} alt={session?.user?.name || user.name} />
                  <AvatarFallback className="bg-blue-500 text-white">
                    {session?.user?.name?.charAt(0) || user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{session?.user?.name || user.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    Member since: {profileData?.createdAt ? format(new Date(profileData.createdAt), "PPP") : user?.createdAt ? format(new Date(user.createdAt), "PPP") : 'N/A'}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside 
          className={cn(
            "fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] bg-card border-r border-border/50 transition-all duration-300",
            isCollapsed ? "w-20" : "w-72"
          )}
        >
          <div className="p-4">

          </div>

          <nav className="sidebar-menu overflow-y-auto h-[calc(100%-5rem)]">
            <ul className="space-y-2 px-2">
              {sidebarLinks.map((link) => (
                <React.Fragment key={link.href}>
                  <li>
                    <Link
                      href={link.href}
                      className={cn(
                        "flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors",
                        pathname === link.href && "bg-primary/10 text-primary"
                      )}
                    >
                      <link.icon className="h-5 w-5 mr-3" />
                      {!isCollapsed && <span>{link.label}</span>}
                    </Link>
                  </li>
                  {link.label === "Statistics" && (
                    <li key="manage-links-dropdown">
                      <button
                        onClick={() => toggleMenu('manageLinks')}
                        className={cn(
                          "w-full flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors",
                          isCollapsed ? "justify-center" : "justify-between"
                        )}
                      >
                        <div className="flex items-center">
                          <LinkIcon className="h-5 w-5 mr-3" />
                          {!isCollapsed && <span>Manage Links</span>}
                        </div>
                        {!isCollapsed && (
                          <ChevronDown
                            className={cn(
                              "h-5 w-5 transition-transform duration-200",
                              openMenus.manageLinks ? "transform rotate-180" : ""
                            )}
                          />
                        )}
                      </button>
                      <AnimatePresence>
                        {!isCollapsed && openMenus.manageLinks && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            {manageLinks.map((link) => (
                              <motion.li
                                key={link.href}
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Link
                                  href={link.href}
                                  className={cn(
                                    "flex items-center px-4 py-2 text-base hover:bg-primary/10 rounded-lg transition-colors ml-6",
                                    pathname === link.href && "bg-primary/10 text-primary"
                                  )}
                                >
                                  <link.icon className="h-5 w-5 mr-3" />
                                  {link.label}
                                </Link>
                              </motion.li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </li>
                  )}
                </React.Fragment>
              ))}
              {/* Tools Dropdown */}
              <li>
                <button
                  onClick={() => toggleMenu('tools')}
                  className={cn(
                    "w-full flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors",
                    isCollapsed ? "justify-center" : "justify-between"
                  )}
                >
                  <div className="flex items-center">
                    <Wrench className="h-5 w-5 mr-3" />
                    {!isCollapsed && <span>Tools</span>}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 transition-transform duration-200",
                        openMenus.tools ? "transform rotate-180" : ""
                      )}
                    />
                  )}
                </button>
                <AnimatePresence>
                  {!isCollapsed && openMenus.tools && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {toolsLinks.map((link) => (
                        <motion.li
                          key={link.href}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: -20, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Link
                            href={link.href}
                            className={cn(
                              "flex items-center px-4 py-2 text-base hover:bg-primary/10 rounded-lg transition-colors ml-6",
                              pathname === link.href && "bg-primary/10 text-primary"
                            )}
                          >
                            <link.icon className="h-5 w-5 mr-3" />
                            {link.label}
                          </Link>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>

              {/* Settings Dropdown */}
              <li>
                <button
                  onClick={() => toggleMenu('settings')}
                  className={cn(
                    "w-full flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors",
                    isCollapsed ? "justify-center" : "justify-between"
                  )}
                >
                  <div className="flex items-center">
                    <Settings className="h-5 w-5 mr-3" />
                    {!isCollapsed && <span>Settings</span>}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 transition-transform duration-200",
                        openMenus.settings ? "transform rotate-180" : ""
                      )}
                    />
                  )}
                </button>
                <AnimatePresence>
                  {!isCollapsed && openMenus.settings && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      {settingsLinks.map((link) => (
                        <motion.li
                          key={link.href}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: -20, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Link
                            href={link.href}
                            className={cn(
                              "flex items-center px-4 py-2 text-base hover:bg-primary/10 rounded-lg transition-colors ml-6",
                              pathname === link.href && "bg-primary/10 text-primary"
                            )}
                          >
                            <link.icon className="h-5 w-5 mr-3" />
                            {link.label}
                          </Link>
                        </motion.li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </li>

              {!isCollapsed && (
                <div className="my-4 border-t border-border/50" />
              )}

              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors",
                      pathname === link.href && "bg-primary/10 text-primary"
                    )}
                  >
                    <link.icon className="h-5 w-5 mr-3" />
                    {!isCollapsed && <span>{link.label}</span>}
                  </Link>
                </li>
              ))}
              {/* Telegram Contact Button - Styled like other sidebar links */}
              {!isCollapsed && (
                <>
                  <li>
                    <a
                      href="https://t.me/+pP8Ze8Nvn-g0YzVl"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors text-blue-500 font-semibold"
                      )}
                    >
                      <Icons.telegram className="h-5 w-5 mr-3" />
                      Telegram channel
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://t.me/ClickMyLinkBot"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-lg transition-colors text-blue-500 font-semibold"
                      )}
                    >
                      <Icons.telegram className="h-5 w-5 mr-3" />
                      Official Telegram Bot
                    </a>
                  </li>
                </>
              )}
            </ul>
          </nav>
        </aside>

        {/* Main content */}
        <main
          className={cn(
            "flex-1 transition-all duration-300 ease-in-out min-h-[calc(100vh-4rem)]",
            isCollapsed ? "ml-20" : "ml-72"
          )}
        >
          <div className="container mx-auto p-6">
            {/* Announcements Section */}
            {!isLoadingAnnouncements && announcements.length > 0 && (
              <div className="mb-6">
                <Carousel
                  opts={{
                    align: "start",
                    loop: true,
                  }}
                  className="w-full max-w-full mx-auto"
                >
                  <CarouselContent>
                    {announcements.map((announcement, index) => (
                      <CarouselItem key={index}>
                        <Card className="w-full">
                          <CardHeader className="flex flex-row items-center space-x-3">
                            <Bell className="h-5 w-5 text-primary" />
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{announcement.title}</h3>
                              <p className="text-sm text-muted-foreground">Published: {format(new Date(announcement.createdAt), "PPP")}</p>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <p className="text-foreground/80">{announcement.content}</p>
                          </CardContent>
                        </Card>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious />
                  <CarouselNext />
                </Carousel>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}