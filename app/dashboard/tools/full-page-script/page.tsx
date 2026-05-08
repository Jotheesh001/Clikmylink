"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  // Code, 
  // Copy, 
  // CheckCircle2, 
  Globe, 
  // Zap,
  // ArrowLeft,
  // ExternalLink,
  Settings,
  // AlertCircle
} from "lucide-react";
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

const scriptCode = `<script src="https://clipmy.link/integrate.js"></script>`;

const advancedScript = `<script>
  window.clipMyLinkConfig = {
    apiKey: 'your-api-key-here',
    excludeDomains: ['example.com', 'trusted-site.com'],
    customDomain: 'your-domain.com',
    trackClicks: true,
    showPreview: false
  };
</script>
<script src="https://clipmy.link/integrate.js"></script>`;

export default function FullPageScriptPage() {
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
    
    toast({
      title: "Copied!",
      description: "Script code copied to clipboard.",
    });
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
              {/* <ArrowLeft className="h-4 w-4 mr-2" /> */}
              Back to Tools
            </Button>
          </Link>
        </div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          {/* <Code className="h-8 w-8 text-primary" /> */}
          Full Page Script Integration
        </h1>
        <p className="text-foreground/70">
          Add our script to any webpage to automatically detect and shorten all external links using ClipMyLink
        </p>
      </motion.div>

      {/* Basic Integration */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {/* <Zap className="h-5 w-5 text-primary" /> */}
              Quick Integration
            </CardTitle>
            <CardDescription>
              Add this single line of code to your website's HTML head section
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <pre className="bg-muted/50 border border-border/30 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm font-mono text-foreground">
                  {scriptCode}
                </code>
              </pre>
              <Button
                variant="outline"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(scriptCode, 'basic')}
              >
                {/* <Copy className="h-4 w-4" /> */}
                Copy
              </Button>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h3 className="font-medium text-blue-700 dark:text-blue-300 mb-2">
                How it works:
              </h3>
              <p className="text-blue-600 dark:text-blue-400 text-sm">
                This script will automatically scan your page and shorten all outbound URLs using our shortening service. 
                It runs after your page loads and converts external links to monetized short links.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Advanced Configuration */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {/* <Settings className="h-5 w-5 text-primary" /> */}
              Advanced Configuration
            </CardTitle>
            <CardDescription>
              Customize the script behavior with additional options
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="relative">
              <pre className="bg-muted/50 border border-border/30 rounded-lg p-4 overflow-x-auto">
                <code className="text-sm font-mono text-foreground whitespace-pre">
                  {advancedScript}
                </code>
              </pre>
              <Button
                variant="outline"
                size="sm"
                className="absolute top-2 right-2"
                onClick={() => copyToClipboard(advancedScript, 'advanced')}
              >
                {/* <Copy className="h-4 w-4" /> */}
                Copy
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-medium">Configuration Options:</h4>
                <ul className="space-y-2 text-sm text-foreground/70">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>apiKey:</strong> Your unique API key for tracking</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>excludeDomains:</strong> Domains to skip shortening</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>customDomain:</strong> Use your own short domain</span>
                  </li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium">Features:</h4>
                <ul className="space-y-2 text-sm text-foreground/70">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>trackClicks:</strong> Enable click analytics</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>showPreview:</strong> Show link preview on hover</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                    <span><strong>autoDetect:</strong> Automatically find new links</span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* How It Works */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {/* <Globe className="h-5 w-5 text-primary" /> */}
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">1</span>
                </div>
                <h3 className="font-medium mb-2">Page Scan</h3>
                <p className="text-sm text-foreground/70">
                  Script scans your page for external links after page load
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">2</span>
                </div>
                <h3 className="font-medium mb-2">Auto Shorten</h3>
                <p className="text-sm text-foreground/70">
                  External URLs are automatically shortened using our API
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">3</span>
                </div>
                <h3 className="font-medium mb-2">Earn Money</h3>
                <p className="text-sm text-foreground/70">
                  Start earning from clicks on the shortened links
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Implementation Guide */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Implementation Guide</CardTitle>
            <CardDescription>
              Step-by-step instructions for different platforms
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3">WordPress</h3>
                <p className="text-sm text-foreground/70 mb-2">
                  Add the script to your theme's header.php file or use a plugin like "Insert Headers and Footers"
                </p>
                <code className="text-xs bg-muted/50 px-2 py-1 rounded">
                  Appearance → Theme Editor → header.php
                </code>
              </div>

              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3">HTML/Static Sites</h3>
                <p className="text-sm text-foreground/70 mb-2">
                  Add the script tag inside the &lt;head&gt; section of your HTML pages
                </p>
                <code className="text-xs bg-muted/50 px-2 py-1 rounded">
                  &lt;head&gt; ... script here ... &lt;/head&gt;
                </code>
              </div>

              <div className="border border-border/30 rounded-lg p-4">
                <h3 className="font-medium mb-3">React/Next.js</h3>
                <p className="text-sm text-foreground/70 mb-2">
                  Add the script to your _document.js or use next/script component
                </p>
                <code className="text-xs bg-muted/50 px-2 py-1 rounded">
                  import Script from 'next/script'
                </code>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Important Notes */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {/* <AlertCircle className="h-5 w-5 text-orange-500" /> */}
              Important Notes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">Performance Impact</h3>
                  <p className="text-sm text-foreground/70">
                    The script is lightweight and loads asynchronously to minimize impact on page speed
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">HTTPS Required</h3>
                  <p className="text-sm text-foreground/70">
                    Your website must use HTTPS for the script to work properly
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2" />
                <div>
                  <h3 className="font-medium">Content Policy</h3>
                  <p className="text-sm text-foreground/70">
                    Ensure your content complies with our terms of service for continued service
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
            <h3 className="text-xl font-semibold mb-2">Need Help?</h3>
            <p className="text-foreground/70 mb-4">
              Our support team is here to help you integrate the script successfully
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/dashboard/settings/support">
                <Button variant="outline">
                  Contact Support
                </Button>
              </Link>
              <Button variant="gradient">
                {/* <ExternalLink className="h-4 w-4 mr-2" /> */}
                View Documentation
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
