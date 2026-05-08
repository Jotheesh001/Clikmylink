"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import AdminSidebar from "./_components/AdminSidebar";
import AdminLoginPage from "./login/page"; // Import the admin login page
import { AdminAuthContextProvider, useAdminAuth } from "./_components/AdminAuthContext";
import { useSession, signOut } from "next-auth/react";

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthContextProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminAuthContextProvider>
  );
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { isAdminLoggedIn, isLoadingAuth } = useAdminAuth();
  const router = useRouter();
  const { data: session } = useSession();
  const [adminEmail, setAdminEmail] = useState<string>("");

  useEffect(() => {
    async function fetchAdminDetails() {
      if (session?.user?.email) {
        // Fetch admin details from API (assume /api/admin-panel/me returns admin info)
        const res = await fetch("/api/admin-panel/me");
        if (res.ok) {
          const data = await res.json();
          setAdminEmail(data.email || session.user.email);
        } else {
          setAdminEmail(session.user.email);
        }
      }
    }
    fetchAdminDetails();
  }, [session]);

  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="ml-4 text-lg">Loading admin panel...</p>
      </div>
    );
  }

  if (!isAdminLoggedIn) {
    return <AdminLoginPage />;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="fixed left-64 right-0 top-0 h-16 bg-card border-b border-border/50 flex items-center justify-end px-8 z-50">
          <span className="mr-4 text-sm text-foreground/80">{adminEmail ? `Logged in as: ${adminEmail}` : ""}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/admin-panel/login" })}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/80 text-sm"
          >
            Logout
          </button>
        </div>
        <main className="flex-1 p-8 pt-24 ml-64"> {/* Adjust ml for sidebar width */}
          {children}
        </main>
      </div>
    </div>
  );
} 