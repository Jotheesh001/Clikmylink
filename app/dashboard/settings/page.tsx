"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Lock, Mail, LifeBuoy } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <div>Loading...</div>;
  }

  const settingsOptions = [
    {
      title: "Profile Settings",
      description: "Update your profile information and avatar",
      icon: User,
      href: "/dashboard/settings/profile",
    },
    {
      title: "Password",
      description: "Change your account password",
      icon: Lock,
      href: "/dashboard/settings/password",
    },
    {
      title: "Email",
      description: "Update your email address",
      icon: Mail,
      href: "/dashboard/settings/email",
    },
  ];

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {settingsOptions.map((option) => (
          <Link key={option.href} href={option.href}>
            <Card className="h-full hover:bg-accent/50 transition-colors cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <option.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{option.title}</CardTitle>
                    <CardDescription>{option.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <LifeBuoy className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Need Help?</CardTitle>
                <CardDescription>
                  Contact our support team for assistance
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/dashboard/support">Contact Support</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 