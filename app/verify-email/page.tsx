"use client";

import { Suspense } from "react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import Loader2 from 'lucide-react/dist/esm/icons/loader-2';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import XCircle from 'lucide-react/dist/esm/icons/x-circle';
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

function VerifyEmailPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState<string>("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);

  useEffect(() => {
    let isMounted = true;

    if (!token || hasVerified) {
      return;
    }

    const verifyEmail = async () => {
      try {
        const response = await fetch(`/api/verify-email?token=${token}`);
        const data = await response.json();
        if (!isMounted) return;
        setHasVerified(true);
        if (data.success) {
          setStatus("success");
          setMessage(data.message);
          setIsRedirecting(true);
          setTimeout(() => {
            if (isMounted) {
              router.push("/login?verified=true");
            }
          }, 1000);
        } else {
          setStatus("error");
          setMessage(data.message || `Verification failed with status ${response.status}`);
        }
      } catch (error) {
        if (isMounted) {
          setStatus("error");
          setMessage(error instanceof Error ? error.message : "Verification failed");
        }
      }
    };

    verifyEmail();

    return () => {
      isMounted = false;
    };
  }, [token, hasVerified, router]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow flex items-center justify-center px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-card border border-border/40 rounded-2xl shadow-xl shadow-black/5 p-8 text-center"
        >
          {status === "loading" && (
            <div className="space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <h1 className="text-2xl font-semibold">Verifying Email...</h1>
              <p className="text-foreground/60">
                Please wait while we verify your email address
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-4">
              <CheckCircle2 className="h-12 w-12 mx-auto text-green-500" />
              <h1 className="text-2xl font-semibold text-green-500">Verification Successful!</h1>
              <p className="text-foreground/60">
                {message}
                {isRedirecting && " Redirecting to login..."}
              </p>
              {isRedirecting && (
                <Button
                  asChild
                  variant="gradient"
                  className="w-full"
                >
                  <Link href="/login?verified=true">
                    Go to Login
                  </Link>
                </Button>
              )}
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              <XCircle className="h-12 w-12 mx-auto text-destructive" />
              <h1 className="text-2xl font-semibold text-destructive">Verification Failed</h1>
              <p className="text-foreground/60">{message}</p>
              <Button
                asChild
                variant="outline"
                className="w-full"
              >
                <Link href="/login">
                  Return to Login
                </Link>
              </Button>
            </div>
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailPageInner />
    </Suspense>
  );
} 