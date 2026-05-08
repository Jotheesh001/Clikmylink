"use client";

import { useState, useEffect } from "react";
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

export default function DevelopersAPIPage() {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [testUrl, setTestUrl] = useState("");
  const [testResponse, setTestResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  // Fetch user's API key on component mount
  useEffect(() => {
    fetchApiKey();
  }, []);

  const fetchApiKey = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        if (data.apiKey) {
          setApiKey(data.apiKey);
        } else {
          // Generate API key if user doesn't have one
          await regenerateApiKey();
        }
      }
    } catch (error) {
      console.error('Error fetching API key:', error);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
    
    toast({
      title: "Copied!",
      description: "Code copied to clipboard.",
    });
  };

  const testAPI = async () => {
    if (!testUrl) {
      toast({
        title: "Error",
        description: "Please enter a URL to test.",
        variant: "destructive"
      });
      return;
    }

    if (!apiKey) {
      toast({
        title: "Error",
        description: "API key not available. Please regenerate your API key.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          longUrl: testUrl
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'API request failed');
      }
      
      setTestResponse(data);
      
      toast({
        title: "API Test Successful",
        description: "Your URL has been shortened successfully.",
      });
    } catch (error: any) {
      console.error('API test error:', error);
      setTestResponse({ error: error.message });
      toast({
        title: "API Test Failed",
        description: error.message || "Failed to test API. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const regenerateApiKey = async () => {
    setIsRegenerating(true);
    
    try {
      const response = await fetch('/api/user/regenerate-api-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to regenerate API key');
      }
      
      setApiKey(data.apiKey);
      
      toast({
        title: "API Key Regenerated",
        description: "Your new API key is ready. Update your applications.",
      });
    } catch (error: any) {
      console.error('Error regenerating API key:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to regenerate API key. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRegenerating(false);
    }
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
          <Key className="h-8 w-8 text-primary" />
          Developer API Documentation
        </h1>
        <p className="text-foreground/70">
          Use our API to shorten links programmatically and integrate ClipMyLink into your applications
        </p>
      </motion.div>

      {/* API Key Management */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              API Key Management
            </CardTitle>
            <CardDescription>
              Your API key is required for all API requests
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <Label htmlFor="apiKey">Your API Key</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="apiKey"
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    readOnly
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyToClipboard(apiKey, 'apikey')}
                  >
                    {copied === 'apikey' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={regenerateApiKey}
                disabled={isRegenerating}
              >
                {isRegenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Regenerate Key
                  </>
                )}
              </Button>
            </div>
            
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
                <div>
                  <h3 className="font-medium text-orange-700 dark:text-orange-300">
                    Keep your API key secure
                  </h3>
                  <p className="text-orange-600 dark:text-orange-400 text-sm mt-1">
                    Never expose your API key in client-side code. Use it only in server-side applications.
                  </p>
                </div>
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

      {/* API Tester */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-primary" />
              API Tester
            </CardTitle>
            <CardDescription>
              Test the API directly from this interface
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="testUrl">URL to Shorten</Label>
                  <Input
                    id="testUrl"
                    type="url"
                    placeholder="https://example.com/long-url"
                    value={testUrl}
                    onChange={(e) => setTestUrl(e.target.value)}
                  />
                </div>
                
                <Button 
                  onClick={testAPI} 
                  disabled={isLoading}
                  className="w-full"
                  variant="gradient"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Testing API...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Test API
                    </>
                  )}
                </Button>
              </div>
              
              <div>
                <Label>API Response</Label>
                <div className="bg-muted/50 border border-border/30 rounded-lg p-4 h-32 overflow-auto">
                  {testResponse ? (
                    <pre className="text-xs font-mono">
                      {JSON.stringify(testResponse, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-foreground/60 text-sm">
                      API response will appear here after testing
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Rate Limits & Documentation */}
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
              <CardTitle>Additional Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Full API Documentation
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Code className="h-4 w-4 mr-2" />
                  SDK Downloads
                </Button>
                <Link href="/dashboard/settings/support">
                  <Button variant="outline" className="w-full justify-start">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    API Support
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}