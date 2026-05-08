"use client";

import { Suspense } from "react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import Mail from 'lucide-react/dist/esm/icons/mail';
import Loader2 from 'lucide-react/dist/esm/icons/loader-2';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";

function VerifyNoticePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams?.get("email") || "";
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<"idle" | "success" | "error">("idle");
  const [resendMessage, setResendMessage] = useState("");

  const handleResendVerification = async () => {
    setIsResending(true);
    setResendStatus("idle");
    setResendMessage("");

    try {
      const response = await fetch("/api/resend-verification", {
        method: "POST",
      });

      const data = await response.json();

      if (response.ok) {
        setResendStatus("success");
        setResendMessage("Verification email sent successfully!");
      } else {
        setResendStatus("error");
        setResendMessage(data.message || "Failed to resend verification email");
      }
    } catch (error) {
      setResendStatus("error");
      setResendMessage("An error occurred while resending the verification email");
    } finally {
      setIsResending(false);
    }
  };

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
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="bg-primary/10 p-4 rounded-full">
                <Mail className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-semibold">Check Your Email</h1>
              <p className="text-foreground/60">
                We've sent you a verification email to:
              </p>
              <p className="font-medium text-foreground">
                {email}
              </p>
              <p className="text-foreground/60">
                Please check your inbox and click the verification link to activate your account.
              </p>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 text-sm text-yellow-600 flex items-start gap-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <p>
                If you don't see the email in your inbox, please check your spam folder. Sometimes verification emails can end up there.
              </p>
            </div>

            {resendStatus === "success" && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500">
                {resendMessage}
              </div>
            )}

            {resendStatus === "error" && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
                {resendMessage}
              </div>
            )}

            <div className="space-y-4">
              <Button
                onClick={handleResendVerification}
                disabled={isResending}
                className="w-full"
                variant="outline"
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Resending...
                  </>
                ) : (
                  "Resend Verification Email"
                )}
              </Button>

              <Link
                href="/login"
                className="inline-flex items-center text-sm text-foreground/60 hover:text-foreground"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Login
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
}

export default function VerifyNoticePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyNoticePageInner />
    </Suspense>
  );
} 