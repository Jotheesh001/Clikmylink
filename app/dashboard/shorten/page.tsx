"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import LinkIcon from 'lucide-react/dist/esm/icons/link'; // aliased as LinkIcon
import Copy from 'lucide-react/dist/esm/icons/copy';
import QrCode from 'lucide-react/dist/esm/icons/qr-code';
import ExternalLink from 'lucide-react/dist/esm/icons/external-link';
import Tag from 'lucide-react/dist/esm/icons/tag';
import Calendar from 'lucide-react/dist/esm/icons/calendar';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Zap from 'lucide-react/dist/esm/icons/zap';
import CheckCircle2 from 'lucide-react/dist/esm/icons/check-circle-2';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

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

export default function ShortenPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    originalUrl: "",
    customAlias: "",
    description: "",
    tags: "",
    expirationDate: "",
    password: "",
    domain: "clipmy.link"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [shortenedLink, setShortenedLink] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newLink = {
        id: Date.now(),
        originalUrl: formData.originalUrl,
        shortUrl: `${formData.domain}/${formData.customAlias || Math.random().toString(36).substr(2, 6)}`,
        description: formData.description,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        createdAt: new Date().toISOString(),
        clicks: 0,
        qrCode: `data:image/svg+xml;base64,${btoa('<svg>QR Code</svg>')}`
      };

      setShortenedLink(newLink);
      
      // Reset form
      setFormData({
        originalUrl: "",
        customAlias: "",
        description: "",
        tags: "",
        expirationDate: "",
        password: "",
        domain: "clipmy.link"
      });

      toast({
        title: "Link Created Successfully!",
        description: "Your shortened link is ready to use.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create shortened link. Please try again.",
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

  return (
    <motion.div
      className="max-w-4xl mx-auto space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2">Create Short Link</h1>
        <p className="text-foreground/70">
          Transform your long URLs into powerful, trackable short links
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-primary" />
                Link Details
              </CardTitle>
              <CardDescription>
                Enter your URL and customize your short link
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="originalUrl">Original URL *</Label>
                  <Input
                    id="originalUrl"
                    type="url"
                    placeholder="https://example.com/very-long-url"
                    value={formData.originalUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, originalUrl: e.target.value }))}
                    required
                    className="h-12"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="domain">Domain</Label>
                    <Select
                      value={formData.domain}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, domain: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clipmy.link">clipmy.link</SelectItem>
                        <SelectItem value="short.ly">short.ly</SelectItem>
                        <SelectItem value="tiny.cc">tiny.cc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customAlias">Custom Alias</Label>
                    <Input
                      id="customAlias"
                      placeholder="my-custom-link"
                      value={formData.customAlias}
                      onChange={(e) => setFormData(prev => ({ ...prev, customAlias: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Optional description for your link"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    placeholder="marketing, social, campaign (comma separated)"
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="expirationDate">Expiration Date</Label>
                    <Input
                      id="expirationDate"
                      type="date"
                      value={formData.expirationDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, expirationDate: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password Protection</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Optional password"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12"
                  disabled={isLoading || !formData.originalUrl}
                  variant="gradient"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating Link...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Create Short Link
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Preview/Result Section */}
        <motion.div variants={itemVariants} className="space-y-6">
          {/* Live Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg border-2 border-dashed border-border">
                  <p className="text-sm text-foreground/60 mb-2">Your short link will be:</p>
                  <p className="font-mono text-lg">
                    {formData.domain}/{formData.customAlias || 'abc123'}
                  </p>
                </div>
                
                {formData.originalUrl && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Original URL:</p>
                    <p className="text-sm text-foreground/70 break-all">{formData.originalUrl}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Success Result */}
          {shortenedLink && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border-green-500/20 bg-green-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="h-5 w-5" />
                    Link Created Successfully!
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-background rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">Short URL:</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(`https://${shortenedLink.shortUrl}`)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <QrCode className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="font-mono text-lg text-primary">{shortenedLink.shortUrl}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-foreground/60">Created:</p>
                      <p>{new Date(shortenedLink.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-foreground/60">Clicks:</p>
                      <p>{shortenedLink.clicks}</p>
                    </div>
                  </div>

                  {shortenedLink.tags.length > 0 && (
                    <div>
                      <p className="text-sm text-foreground/60 mb-2">Tags:</p>
                      <div className="flex flex-wrap gap-2">
                        {shortenedLink.tags.map((tag: string, index: number) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Tips Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-blue-500" />
                Pro Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <p>Use descriptive custom aliases for better branding</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <p>Add tags to organize and track your links effectively</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <p>Set expiration dates for time-sensitive campaigns</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-primary rounded-full mt-2" />
                <p>Use password protection for sensitive content</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}