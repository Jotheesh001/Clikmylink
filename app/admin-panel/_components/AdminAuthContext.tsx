"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import Cookies from "js-cookie";

interface AdminAuthContextType {
  isAdminLoggedIn: boolean;
  login: (token: string) => void;
  logout: () => void;
  isLoadingAuth: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthContextProvider({ children }: { children: ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const token = Cookies.get("admin-token");
    if (token) {
      // In a real application, you would also want to verify this token with your backend
      // For now, presence of token means logged in
      setIsAdminLoggedIn(true);
    }
    setIsLoadingAuth(false);
  }, []);

  const login = (token: string) => {
    Cookies.set("admin-token", token, { expires: 1/24, secure: process.env.NODE_ENV === "production" }); // 1 hour expiration
    setIsAdminLoggedIn(true);
    toast({
      title: "Login Successful",
      description: "Welcome to the Admin Panel!",
    });
    router.push("/admin-panel"); // Redirect to the main admin dashboard
  };

  const logout = () => {
    Cookies.remove("admin-token");
    setIsAdminLoggedIn(false);
    toast({
      title: "Logged Out",
      description: "You have been logged out from the admin panel.",
    });
    router.push("/admin-panel/login"); // Redirect to admin login page
  };

  return (
    <AdminAuthContext.Provider value={{ isAdminLoggedIn, login, logout, isLoadingAuth }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthContextProvider");
  }
  return context;
} 