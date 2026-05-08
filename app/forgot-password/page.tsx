"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import Mail from 'lucide-react/dist/esm/icons/mail';
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

interface ErrorResponse {
  error: string;
  details?: any;
}

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errorDetails, setErrorDetails] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    setErrorDetails([]);

    try {
      const response = await fetch("/api/auth/request-reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data: ErrorResponse = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage("OTP has been sent to your email");
        setTimeout(() => {
          router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
        }, 2000);
      } else {
        setStatus("error");
        setMessage(data.error || "Failed to send OTP");
        
        // Handle rate limiting details
        if (data.details?.resetTime) {
          const resetTime = new Date(data.details.resetTime);
          const timeLeft = Math.ceil((resetTime.getTime() - Date.now()) / 1000 / 60);
          setErrorDetails([`Please try again in ${timeLeft} minutes`]);
        }
        
        // Handle other error details
        if (data.details && Array.isArray(data.details)) {
          setErrorDetails(data.details);
        }
      }
    } catch (error) {
      setStatus("error");
      setMessage("An unexpected error occurred");
      console.error("Error in forgot password request:", error);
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
          className="w-full max-w-md bg-card border border-border/40 rounded-2xl shadow-xl shadow-black/5 p-8"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Forgot Password</h1>
            <p className="text-foreground/60">
              Enter your email to receive a reset OTP
            </p>
          </div>

          {status === "error" && (
            <div className="mb-6 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-center text-destructive mb-2">
                <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                <p className="text-sm font-medium">{message}</p>
              </div>
              {errorDetails.length > 0 && (
                <ul className="text-sm text-destructive/80 space-y-1 mt-2">
                  {errorDetails.map((detail, index) => (
                    <li key={index} className="flex items-center">
                      <AlertCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {status === "success" && (
            <div className="mb-6 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center text-green-500">
              <CheckCircle2 className="h-5 w-5 mr-2 flex-shrink-0" />
              <p className="text-sm">{message}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground/80"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-foreground/40" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-background border border-border/50 rounded-lg focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-colors"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="gradient"
              className="w-full py-6 shadow-lg shadow-primary/10"
              disabled={status === "loading" || status === "success"}
            >
              {status === "loading" ? "Sending OTP..." : "Send OTP"}
            </Button>
          </form>
        </motion.div>
      </div>
      <Footer />
    </div>
  );
} 