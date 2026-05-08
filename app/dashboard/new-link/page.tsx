"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import {
  Link as LinkIcon,
  BarChart3,
  Calendar as CalendarIcon
  // Copy,
  // CheckCircle2,
  // Edit,
  // Clock,
  // Loader2
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface FormData {
  originalUrl: string;
  customAlias: string;
  expirationDate: Date | undefined;
  enableAnalytics: boolean;
}

interface CreatedLink {
  id: string;
  originalUrl: string;
  shortUrl: string;
  customAlias?: string;
  expirationDate?: Date;
  enableAnalytics: boolean;
  createdAt: Date;
}

export default function NewLinkPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState<FormData>({
    originalUrl: "",
    customAlias: "",
    expirationDate: undefined,
    enableAnalytics: true,
  });
  const [createdLink, setCreatedLink] = useState<CreatedLink | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  // Auto-focus on URL input when component mounts
  useEffect(() => {
    const urlInput = document.getElementById("originalUrl");
    if (urlInput) {
      urlInput.focus();
    }
    // Set origin for client-side
    setOrigin(window.location.origin);
  }, []);

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: Partial<Record<string, string>> = {};

    // URL validation
    if (!formData.originalUrl) {
      newErrors.originalUrl = "URL is required";
    } else {
      try {
        new URL(formData.originalUrl);
      } catch {
        newErrors.originalUrl = "Please enter a valid URL";
      }
    }

    // Custom alias validation
    if (formData.customAlias) {
      if (!/^[a-zA-Z0-9-_]+$/.test(formData.customAlias)) {
        newErrors.customAlias = "Alias can only contain letters, numbers, hyphens, and underscores";
      }
      if (formData.customAlias.length < 3) {
        newErrors.customAlias = "Alias must be at least 3 characters long";
      }
      if (formData.customAlias.length > 20) {
        newErrors.customAlias = "Alias must be less than 20 characters";
      }
    }

    // Expiration date validation
    if (formData.expirationDate && formData.expirationDate <= new Date()) {
      newErrors.expirationDate = "Expiration date must be in the future";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalUrl: formData.originalUrl,
          alias: formData.customAlias || undefined,
          expiresAt: formData.expirationDate,
          enableAnalytics: formData.enableAnalytics,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create short link");
      }

      const newLink: CreatedLink = {
        id: data._id || data.id,
        originalUrl: formData.originalUrl,
        shortUrl: `${origin}/${data.shortUrl}`,
        customAlias: formData.customAlias || undefined,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : undefined,
        enableAnalytics: formData.enableAnalytics,
        createdAt: new Date(),
      };

      setCreatedLink(newLink);
      
      // Reset form
      setFormData({
        originalUrl: "",
        customAlias: "",
        expirationDate: undefined,
        enableAnalytics: true,
      });

      toast({
        title: "Success!",
        description: "Short link created successfully! Visitors will see an ad and countdown before reaching the final destination. Direct visits to the short link will redirect to https://indianchapter.com/contact/?t=TOKEN.",
      });
    } catch (error: any) {
      console.error("Error creating short link:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create short link. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Error copying to clipboard:", error);
      toast({
        title: "Error",
        description: "Failed to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setCreatedLink(null);
    setFormData({
      originalUrl: "",
      customAlias: "",
      expirationDate: undefined,
      enableAnalytics: true,
    });
    setErrors({});
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      className="max-w-4xl mx-auto space-y-6 p-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-2">
          <LinkIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Create New Short Link</h1>
        </div>
        <p className="text-foreground/70 text-lg">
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
                Enter your URL and customize your short link settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Original URL */}
                <div className="space-y-2">
                  <Label htmlFor="originalUrl" className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Enter the URL to shorten
                  </Label>
                  <Input
                    id="originalUrl"
                    type="url"
                    placeholder="https://example.com"
                    value={formData.originalUrl}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, originalUrl: e.target.value }));
                      if (errors.originalUrl) {
                        setErrors(prev => ({ ...prev, originalUrl: undefined }));
                      }
                    }}
                    className={cn(errors.originalUrl && "border-red-500")}
                    required
                  />
                  {errors.originalUrl && (
                    <p className="text-sm text-red-500">{errors.originalUrl}</p>
                  )}
                </div>

                {/* Custom Alias */}
                <div className="space-y-2">
                  <Label htmlFor="customAlias" className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Custom alias (optional)
                  </Label>
                  <Input
                    id="customAlias"
                    type="text"
                    placeholder="e.g., my-custom-link"
                    value={formData.customAlias}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, customAlias: e.target.value }));
                      if (errors.customAlias) {
                        setErrors(prev => ({ ...prev, customAlias: undefined }));
                      }
                    }}
                    className={cn(errors.customAlias && "border-red-500")}
                  />
                  {errors.customAlias && (
                    <p className="text-sm text-red-500">{errors.customAlias}</p>
                  )}
                  <p className="text-xs text-foreground/60">
                    Leave empty for auto-generated alias
                  </p>
                </div>

                {/* Expiration Date */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    Set expiration date (optional)
                  </Label>
                  <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.expirationDate && "text-muted-foreground",
                          errors.expirationDate && "border-red-500"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.expirationDate ? (
                          format(formData.expirationDate, "PPP")
                        ) : (
                          "Pick a date"
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.expirationDate}
                        onSelect={(date) => {
                          let newDate: Date | undefined = undefined;
                          if (typeof date === "string") {
                            newDate = new Date(date);
                          } else if (date instanceof Date) {
                            newDate = date;
                          }
                          setFormData(prev => ({ ...prev, expirationDate: newDate }));
                          setIsCalendarOpen(false);
                          if (errors.expirationDate) {
                            setErrors(prev => ({ ...prev, expirationDate: undefined }));
                          }
                        }}
                        disabled={(date) => date <= new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.expirationDate && (
                    <p className="text-sm text-red-500">{String(errors.expirationDate)}</p>
                  )}
                  <p className="text-xs text-foreground/60">
                    Automatically disables the short link after the selected date
                  </p>
                </div>

                {/* Analytics Tracking */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Track link visits and analytics
                    </Label>
                    <p className="text-xs text-foreground/60">
                      Monitor clicks, locations, and device information
                    </p>
                  </div>
                  <Switch
                    checked={formData.enableAnalytics}
                    onCheckedChange={(checked) =>
                      setFormData(prev => ({ ...prev, enableAnalytics: checked }))
                    }
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-12"
                  disabled={isLoading || !formData.originalUrl}
                >
                  {isLoading ? (
                    <>
                      <LinkIcon className="h-4 w-4 mr-2 animate-spin" />
                      Creating Short Link...
                    </>
                  ) : (
                    <>
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Create Short Link
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Result Section: Only show if a link is created */}
        <motion.div variants={itemVariants} className="space-y-6">
          <AnimatePresence>
            {createdLink && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-green-500/20 bg-green-500/5">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-green-600">
                      <LinkIcon className="h-5 w-5" />
                      Short Link Created Successfully!
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="mt-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Short Link Created</CardTitle>
                          <CardDescription>
                            This link will redirect to an ad/counter page before the final destination. Direct visits will go to <b>https://indianchapter.com/contact/?t=TOKEN</b>.
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex items-center gap-2">
                            <Input readOnly value={createdLink.shortUrl} className="w-full" />
                            <Button onClick={() => copyToClipboard(createdLink.shortUrl)} variant="outline">
                              {copied ? <LinkIcon className="h-4 w-4 text-green-500" /> : <LinkIcon className="h-4 w-4" />} Copy
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    <div className={`grid gap-4 text-sm ${createdLink.expirationDate ? 'grid-cols-3' : 'grid-cols-2'}`}>
                      <div>
                        <p className="text-foreground/60">Original URL:</p>
                        <p className="text-foreground/80 truncate">{createdLink.originalUrl}</p>
                      </div>
                      <div>
                        <p className="text-foreground/60">Analytics:</p>
                        <p className="text-foreground/80">
                          {createdLink.enableAnalytics ? "Enabled" : "Disabled"}
                        </p>
                      </div>
                      {createdLink.expirationDate && (
                        <div>
                          <p className="text-foreground/60">Expires At:</p>
                          <p className="text-foreground/80">
                            {format(createdLink.expirationDate, 'PPP p')}
                          </p>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={resetForm}
                      variant="outline"
                      className="w-full"
                    >
                      <LinkIcon className="h-4 w-4 mr-2" />
                      Create Another Link
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
} 