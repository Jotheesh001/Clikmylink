"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Key from 'lucide-react/dist/esm/icons/key';
import Copy from 'lucide-react/dist/esm/icons/copy';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import Code from 'lucide-react/dist/esm/icons/code';
import Send from 'lucide-react/dist/esm/icons/send';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw';
import Eye from 'lucide-react/dist/esm/icons/eye';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Zap from 'lucide-react/dist/esm/icons/zap';
import Shield from 'lucide-react/dist/esm/icons/shield';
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

const curlExample = `curl -X POST https://clipmy.link/api/shorten \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d '{
    "longUrl": "https://example.com/very-long-url",
    "customAlias": "my-link",
    "tags": ["marketing", "campaign"]
  }'`;

const jsExample = `const response = await fetch('https://clipmy.link/api/shorten', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    longUrl: 'https://example.com/very-long-url',
    customAlias: 'my-link',
    tags: ['marketing', 'campaign']
  })
});

const data = await response.json();
console.log(data.shortUrl);`;

const pythonExample = `import requests

url = "https://clipmy.link/api/shorten"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_API_KEY"
}
data = {
    "longUrl": "https://example.com/very-long-url",
    "customAlias": "my-link",
    "tags": ["marketing", "campaign"]
}

response = requests.post(url, json=data, headers=headers)
result = response.json()
print(result["shortUrl"])`;

export default function APIDocsPage() {
  const { toast } = useToast();
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
    
    toast({
      title: "Copied!",
      description: "Code copied to clipboard.",
    });
  };

  return (
    <motion.div
      className="space-y-6 max-w-6xl mx-auto p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-2 mb-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
        <h1 className="text-4xl font-bold mb-4 flex items-center gap-3">
          <Globe className="h-10 w-10 text-primary" />
          ClipMyLink API Documentation
        </h1>
        <p className="text-xl text-foreground/70 mb-6">
          Integrate our powerful URL shortening API into your applications, websites, or automation tools.
        </p>
      </motion.div>

      {/* Overview */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" />
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Key className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Authentication</h3>
                <p className="text-sm text-foreground/70">
                  Every request must include your personal API key in the headers. This ensures that only authorized users can access their data.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Send a POST Request</h3>
                <p className="text-sm text-foreground/70">
                  Use a simple POST request to send your long URL. Our server will generate a unique short link and return it instantly.
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Real-Time Response</h3>
                <p className="text-sm text-foreground/70">
                  The API responds with the shortened link and stores it in your database immediately. All links created via the API are also visible in your dashboard.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* API Endpoint */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>API Endpoint</CardTitle>
            <CardDescription>
              Base endpoint for shortening URLs
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 border border-border/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">POST</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard('https://clipmy.link/api/shorten', 'endpoint')}
                >
                  {copied === 'endpoint' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <code className="text-sm font-mono">https://clipmy.link/api/shorten</code>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-3">Request Headers</h3>
                <div className="bg-muted/50 border border-border/30 rounded-lg p-3">
                  <pre className="text-xs font-mono">
{`Content-Type: application/json
Authorization: Bearer YOUR_API_KEY`}
                  </pre>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-3">Request Body</h3>
                <div className="bg-muted/50 border border-border/30 rounded-lg p-3">
                  <pre className="text-xs font-mono">
{`{
  "longUrl": "https://example.com",
  "customAlias": "optional",
  "tags": ["tag1", "tag2"]
}`}
                  </pre>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-medium mb-3">Response</h3>
              <div className="bg-muted/50 border border-border/30 rounded-lg p-3">
                <pre className="text-xs font-mono">
{`{
  "success": true,
  "shortUrl": "https://clipmy.link/abc123",
  "longUrl": "https://example.com",
  "createdAt": "2025-01-20T12:00:00Z",
  "clicks": 0,
  "id": "unique_id"
}`}
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Code Examples */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Code Examples</CardTitle>
            <CardDescription>
              Implementation examples in different programming languages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* cURL Example */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">cURL</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(curlExample, 'curl')}
                >
                  {copied === 'curl' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="bg-muted/50 border border-border/30 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm font-mono">
                  <code>{curlExample}</code>
                </pre>
              </div>
            </div>

            {/* JavaScript Example */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">JavaScript (Fetch)</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(jsExample, 'js')}
                >
                  {copied === 'js' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="bg-muted/50 border border-border/30 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm font-mono">
                  <code>{jsExample}</code>
                </pre>
              </div>
            </div>

            {/* Python Example */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Python</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(pythonExample, 'python')}
                >
                  {copied === 'python' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="bg-muted/50 border border-border/30 rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm font-mono">
                  <code>{pythonExample}</code>
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Rate Limits & Security */}
      <motion.div variants={itemVariants}>
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Rate Limits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Requests per minute</span>
                  <span className="font-medium">100</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Requests per hour</span>
                  <span className="font-medium">1,000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Requests per day</span>
                  <span className="font-medium">10,000</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-orange-700 dark:text-orange-300 text-sm">
                        Keep your API key secure
                      </h3>
                      <p className="text-orange-600 dark:text-orange-400 text-xs mt-1">
                        Never expose your API key in client-side code. Use it only in server-side applications.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-foreground/70">
                  <p>• All API requests must use HTTPS</p>
                  <p>• API keys are required for all endpoints</p>
                  <p>• Rate limiting is enforced per API key</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div variants={itemVariants}>
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">Ready to Get Started?</h2>
              <p className="text-foreground/70">
                Sign up for a free account to get your API key and start shortening URLs programmatically.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/register">
                  <Button size="lg" variant="gradient">
                    <Zap className="h-4 w-4 mr-2" />
                    Get Your API Key
                  </Button>
                </Link>
                <Link href="/dashboard/tools/api">
                  <Button size="lg" variant="outline">
                    <Code className="h-4 w-4 mr-2" />
                    View Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
} 