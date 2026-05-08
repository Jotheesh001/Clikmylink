"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Zap from 'lucide-react/dist/esm/icons/zap';
import LinkIcon from 'lucide-react/dist/esm/icons/link'; // aliased as LinkIcon
import Copy from 'lucide-react/dist/esm/icons/copy';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import QrCode from 'lucide-react/dist/esm/icons/qr-code';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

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

export default function QuickLinkPage() {
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shortenedLink, setShortenedLink] = useState<any>(null);
  const [recentLinks, setRecentLinks] = useState<any[]>([]);

  const generateRandomAlias = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleQuickShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);

    try {
      // Get user's API key
      const profileResponse = await fetch('/api/user/profile');
      if (!profileResponse.ok) {
        throw new Error('Failed to get user profile');
      }
      const profileData = await profileResponse.json();
      
      if (!profileData.apiKey) {
        toast({
          title: "API Key Required",
          description: "Please generate an API key in the API tools section first.",
          variant: "destructive"
        });
        return;
      }

      // Call the real API
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${profileData.apiKey}`
        },
        body: JSON.stringify({
          longUrl: url
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      const newLink = {
        id: data.id || Date.now(),
        originalUrl: url,
        shortUrl: data.shortUrl,
        alias: data.shortUrl.split('/').pop(),
        createdAt: data.createdAt || new Date().toISOString(),
        clicks: data.clicks || 0,
        earnings: data.earnings || 0
      };

      setShortenedLink(newLink);
      setRecentLinks(prev => [newLink, ...prev.slice(0, 4)]);
      setUrl("");

      // Notify other pages
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('link-created'));
      }

      toast({
        title: "Link Created!",
        description: "Your quick link is ready to use.",
      });
    } catch (error: any) {
      console.error('Quick shorten error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create link. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard.",
    });
  };

  const createAnother = () => {
    setShortenedLink(null);
    setUrl("");
  };

  return (
    <motion.div
      className="space-y-6 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-2 mb-4">
          <Link href="/dashboard/tools">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tools
            </Button>
          </Link>
        </div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Zap className="h-8 w-8 text-primary" />
          Quick Link
        </h1>
        <p className="text-foreground/70">
          Instantly shorten URLs with automatically generated aliases
        </p>
      </motion.div>

      {/* Quick Shorten Form */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Quick URL Shortener
            </CardTitle>
            <CardDescription>
              Paste your URL and get an instant short link with a random alias
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!shortenedLink ? (
              <form onSubmit={handleQuickShorten} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="url">Enter URL to Shorten</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com/your-long-url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                    className="h-12 text-lg"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12"
                  disabled={isLoading || !url}
                  variant="gradient"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating Quick Link...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Create Quick Link
                    </>
                  )}
                </Button>

                <div className="text-center text-sm text-foreground/60">
                  <p>✨ Automatic alias generation</p>
                  <p>⚡ Instant creation</p>
                  <p>📊 Full analytics included</p>
                </div>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Quick Link Created!</h3>
                  <p className="text-foreground/70">Your link is ready to share</p>
                </div>

                <div className="p-6 bg-muted/50 rounded-lg border-2 border-green-500/20">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-foreground/60">Short URL</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input
                          value={shortenedLink.shortUrl}
                          readOnly
                          className="font-mono text-lg"
                        />
                        <Button
                          variant="outline"
                          onClick={() => copyToClipboard(shortenedLink.shortUrl)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm text-foreground/60">Original URL</Label>
                      <p className="text-sm text-foreground/80 mt-1 break-all">
                        {shortenedLink.originalUrl}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => window.open(shortenedLink.shortUrl, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Test Link
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <QrCode className="h-4 w-4 mr-2" />
                        QR Code
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button onClick={createAnother} variant="gradient" className="flex-1">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Create Another
                  </Button>
                  <Link href="/dashboard/links" className="flex-1">
                    <Button variant="outline" className="w-full">
                      View All Links
                    </Button>
                  </Link>
                </div>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Quick Links */}
      {recentLinks.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle>Recent Quick Links</CardTitle>
              <CardDescription>
                Your last few quick links created
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentLinks.map((link, index) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-sm text-primary">
                        {link.shortUrl}
                      </div>
                      <div className="text-xs text-foreground/60 truncate">
                        {link.originalUrl}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(link.shortUrl)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(link.shortUrl, '_blank')}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Features Info */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Quick Link Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Instant Creation</h3>
                    <p className="text-sm text-foreground/70">
                      No need to think of custom aliases - we generate them automatically
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <LinkIcon className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Full Analytics</h3>
                    <p className="text-sm text-foreground/70">
                      Track clicks, earnings, and performance just like custom links
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Same Earnings</h3>
                    <p className="text-sm text-foreground/70">
                      Earn the same $6 CPM rate as your custom shortened links
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <RefreshCw className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium">Bulk Friendly</h3>
                    <p className="text-sm text-foreground/70">
                      Perfect for quickly shortening multiple URLs in succession
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}