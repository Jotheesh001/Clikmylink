"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Bookmark from 'lucide-react/dist/esm/icons/bookmark';
import Copy from 'lucide-react/dist/esm/icons/copy';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Zap from 'lucide-react/dist/esm/icons/zap';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import MousePointer from 'lucide-react/dist/esm/icons/mouse-pointer';
import Smartphone from 'lucide-react/dist/esm/icons/smartphone';
import Monitor from 'lucide-react/dist/esm/icons/monitor';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import Check from 'lucide-react/dist/esm/icons/check';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

export default function BookmarkletPage() {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const bookmarkletCode = `(function(){window.open('https://clipmy.link/bookmarklet?url='+encodeURIComponent(window.location.href),'_blank','width=500,height=400,scrollbars=yes,resizable=yes');})();`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkletCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Bookmarklet code copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to copy bookmarklet code",
        variant: "destructive",
      });
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", bookmarkletCode);
  };

  return (
    <motion.div
      className="space-y-6 max-w-6xl mx-auto"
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
          <Bookmark className="h-8 w-8 text-primary" />
          Bookmarklet Tool
        </h1>
        <p className="text-foreground/70">
          Drag this button to your bookmarks bar. Click it on any page to shorten the current URL instantly.
        </p>
      </motion.div>

      {/* Bookmarklet Button */}
      <motion.div variants={itemVariants}>
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              ClipMyLink Bookmarklet
            </CardTitle>
            <CardDescription>
              Drag the button below to your bookmarks bar for instant link shortening
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="inline-block p-4 bg-background border-2 border-dashed border-primary/30 rounded-lg">
                <Button
                  draggable
                  onDragStart={handleDragStart}
                  className="cursor-move"
                >
                  Shorten URL
                </Button>
              </div>
              <p className="text-sm text-foreground/60 mt-4">
                ⬆️ Drag this button to your bookmarks bar
              </p>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h3 className="font-medium text-blue-700 dark:text-blue-300 mb-2">
                How to use:
              </h3>
              <ol className="text-blue-600 dark:text-blue-400 text-sm space-y-1">
                <li>1. Drag the button above to your browser's bookmarks bar</li>
                <li>2. Navigate to any webpage you want to shorten</li>
                <li>3. Click the bookmarklet in your bookmarks bar</li>
                <li>4. A popup will open with the shortened URL ready to copy</li>
              </ol>
            </div>

            <div className="flex justify-center">
              <Button variant="outline" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied
                  </>
                ) : (
                  <Copy className="h-4 w-4 mr-2" />
                )}
                Copy Bookmarklet Code
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* How It Works */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MousePointer className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">1. Drag & Drop</h3>
                <p className="text-sm text-foreground/70">
                  Drag the bookmarklet button to your browser's bookmarks bar
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">2. Browse</h3>
                <p className="text-sm text-foreground/70">
                  Visit any webpage you want to create a short link for
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">3. Click</h3>
                <p className="text-sm text-foreground/70">
                  Click the bookmarklet to instantly shorten the current page URL
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Copy className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium mb-2">4. Share</h3>
                <p className="text-sm text-foreground/70">
                  Copy the shortened URL and share it anywhere you want
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Browser Compatibility */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Browser Compatibility</CardTitle>
            <CardDescription>
              The bookmarklet works on all major browsers and devices
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <Monitor className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-medium mb-2">Desktop Browsers</h3>
                <ul className="text-sm text-foreground/70 space-y-1">
                  <li>✅ Chrome</li>
                  <li>✅ Firefox</li>
                  <li>✅ Safari</li>
                  <li>✅ Edge</li>
                  <li>✅ Opera</li>
                </ul>
              </div>
              <div className="text-center">
                <Smartphone className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-medium mb-2">Mobile Browsers</h3>
                <ul className="text-sm text-foreground/70 space-y-1">
                  <li>✅ Chrome Mobile</li>
                  <li>✅ Safari iOS</li>
                  <li>✅ Firefox Mobile</li>
                  <li>✅ Samsung Internet</li>
                  <li>✅ Opera Mobile</li>
                </ul>
              </div>
              <div className="text-center">
                <ExternalLink className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-medium mb-2">Features</h3>
                <ul className="text-sm text-foreground/70 space-y-1">
                  <li>✅ Popup window</li>
                  <li>✅ Auto URL detection</li>
                  <li>✅ One-click copy</li>
                  <li>✅ Analytics tracking</li>
                  <li>✅ Custom aliases</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Installation Guide */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Installation Guide</CardTitle>
            <CardDescription>
              Step-by-step instructions for different browsers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggMEMzLjU4IDAgMCAzLjU4IDAgOEM0LjM2IDEyLjQyIDcuNjQgMTYgOCAxNkMxMi40MiAxNiAxNiAxMi40MiAxNiA4QzE2IDMuNTggMTIuNDIgMCA4IDBaTTggMTQuNEM0LjQ3IDE0LjQgMS42IDExLjUzIDEuNiA4QzEuNiA0LjQ3IDQuNDcgMS42IDggMS42QzExLjUzIDEuNiAxNC40IDQuNDcgMTQuNCA4QzE0LjQgMTEuNTMgMTEuNTMgMTQuNCA4IDE0LjRaIiBmaWxsPSIjNEY4NUY0Ii8+Cjwvc3ZnPgo=" alt="Chrome" className="w-4 h-4" />
                  Chrome / Edge
                </h3>
                <ol className="text-sm text-foreground/70 space-y-1">
                  <li>1. Make sure your bookmarks bar is visible (Ctrl+Shift+B)</li>
                  <li>2. Drag the bookmarklet button to the bookmarks bar</li>
                  <li>3. The bookmarklet will appear as a bookmark</li>
                  <li>4. Click it on any page to shorten the URL</li>
                </ol>
              </div>

              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggMEMzLjU4IDAgMCAzLjU4IDAgOEM0LjM2IDEyLjQyIDcuNjQgMTYgOCAxNkMxMi40MiAxNiAxNiAxMi40MiAxNiA4QzE2IDMuNTggMTIuNDIgMCA4IDBaTTggMTQuNEM0LjQ3IDE0LjQgMS42IDExLjUzIDEuNiA4QzEuNiA0LjQ3IDQuNDcgMS42IDggMS42QzExLjUzIDEuNiAxNC40IDQuNDcgMTQuNCA4QzE0LjQgMTEuNTMgMTEuNTMgMTQuNCA4IDE0LjRaIiBmaWxsPSIjRkY5NTAwIi8+Cjwvc3ZnPgo=" alt="Firefox" className="w-4 h-4" />
                  Firefox
                </h3>
                <ol className="text-sm text-foreground/70 space-y-1">
                  <li>1. Show bookmarks toolbar (Ctrl+Shift+B)</li>
                  <li>2. Drag the bookmarklet to the bookmarks toolbar</li>
                  <li>3. Right-click and select "Properties" to edit if needed</li>
                  <li>4. Click the bookmark on any page to use</li>
                </ol>
              </div>

              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggMEMzLjU4IDAgMCAzLjU4IDAgOEM0LjM2IDEyLjQyIDcuNjQgMTYgOCAxNkMxMi40MiAxNiAxNiAxMi40MiAxNiA4QzE2IDMuNTggMTIuNDIgMCA4IDBaTTggMTQuNEM0LjQ3IDE0LjQgMS42IDExLjUzIDEuNiA4QzEuNiA0LjQ3IDQuNDcgMS42IDggMS42QzExLjUzIDEuNiAxNC40IDQuNDcgMTQuNCA4QzE0LjQgMTEuNTMgMTEuNTMgMTQuNCA4IDE0LjRaIiBmaWxsPSIjMDA3QUZGIi8+Cjwvc3ZnPgo=" alt="Safari" className="w-4 h-4" />
                  Safari
                </h3>
                <ol className="text-sm text-foreground/70 space-y-1">
                  <li>1. Show favorites bar (View → Show Favorites Bar)</li>
                  <li>2. Drag the bookmarklet to the favorites bar</li>
                  <li>3. The bookmark will be added automatically</li>
                  <li>4. Click it on any page to shorten the URL</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Popup Preview */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Popup Preview</CardTitle>
            <CardDescription>
              This is what you'll see when you click the bookmarklet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-md mx-auto">
              <div className="bg-background border-2 border-border/30 rounded-lg shadow-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Bookmark className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">ClipMyLink Shortener</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground/70">Original URL</label>
                    <div className="mt-1 p-2 bg-muted/50 rounded border text-sm font-mono">
                      https://example.com/very-long-url...
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground/70">Short URL</label>
                    <div className="mt-1 flex gap-2">
                      <div className="flex-1 p-2 bg-primary/10 border border-primary/20 rounded text-sm font-mono text-primary">
                        clipmy.link/abc123
                      </div>
                      <Button size="sm" variant="outline">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" variant="gradient" className="flex-1">
                      Copy Link
                    </Button>
                    <Button size="sm" variant="outline">
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tips & Troubleshooting */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Tips & Troubleshooting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">Bookmarklet Not Working?</h3>
                  <p className="text-sm text-foreground/70">
                    Make sure JavaScript is enabled in your browser and popup blockers are disabled for ClipMyLink.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">Mobile Usage</h3>
                  <p className="text-sm text-foreground/70">
                    On mobile devices, you may need to manually add the bookmark by copying the code and creating a new bookmark.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">Secure Pages</h3>
                  <p className="text-sm text-foreground/70">
                    The bookmarklet works on both HTTP and HTTPS pages, but some secure banking sites may block it.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* CTA */}
      <motion.div variants={itemVariants}>
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">Start Using the Bookmarklet</h3>
            <p className="text-foreground/70 mb-4">
              Drag the bookmarklet to your bookmarks bar and start shortening URLs with one click
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/dashboard/settings/support">
                <Button variant="outline">
                  Need Help?
                </Button>
              </Link>
              <Link href="/dashboard/tools">
                <Button variant="gradient">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Explore More Tools
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}