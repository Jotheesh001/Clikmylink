"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, CreditCard, Bell,
  LifeBuoy
} from "lucide-react";

interface SidebarLink {
  icon: React.ElementType;
  label: string;
  href: string;
}

const sidebarLinks: SidebarLink[] = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/admin-panel" },
  { icon: Users, label: "Users", href: "/admin-panel/users" },
  { icon: CreditCard, label: "Withdrawals", href: "/admin-panel/withdrawals" },
  { icon: Bell, label: "Announcements", href: "/admin-panel/announcements" },
  { icon: CreditCard, label: "Invoices", href: "/admin-panel/invoices" },
  { icon: LifeBuoy, label: "Support Tickets", href: "/admin-panel/support-tickets" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 z-40 h-screen w-64 bg-card border-r border-border/50 pt-16">
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-6 text-primary">Admin Panel</h2>
      </div>
      <nav className="sidebar-menu overflow-y-auto h-[calc(100%-7rem)]">
        <ul className="space-y-2 px-2">
          {sidebarLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "flex items-center px-4 py-3 text-base hover:bg-primary/10 rounded-md",
                  pathname === link.href ? "bg-primary/20 text-primary" : "text-foreground"
                )}
              >
                <link.icon className="h-5 w-5" />
                <span className="ml-3">{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
} 