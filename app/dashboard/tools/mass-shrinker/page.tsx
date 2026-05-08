"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  // Download,
  // Plus,
  // Trash2,
  // Copy,
  // ArrowLeft
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

export default function MassShrinkPage() {
  const { toast } = useToast();
  const [urls, setUrls] = useState<string[]>(['']);
  const [bulkText, setBulkText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'manual' | 'bulk' | 'csv'>('manual');

  const addUrlField = () => {
    setUrls([...urls, '']);
  };

  const removeUrlField = (index: number) => {
    setUrls(urls.filter((_, i) => i !== index));
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const processBulkText = () => {
    const urlList = bulkText.split('\n').filter(url => url.trim());
    setUrls(urlList);
    setActiveTab('manual');
  };

  const handleMassShorten = async () => {
    const validUrls = urls.filter(url => url.trim());
    if (validUrls.length === 0) {
      toast({
        title: "No URLs to process",
        description: "Please add at least one valid URL.",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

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

      // Process URLs in batches
      const batchSize = 5; // Process 5 URLs at a time to avoid overwhelming the API
      const processedResults = [];
      
      for (let i = 0; i < validUrls.length; i += batchSize) {
        const batch = validUrls.slice(i, i + batchSize);
        
        // Process batch in parallel
        const batchPromises = batch.map(async (url) => {
          try {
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
              return {
                id: Date.now() + Math.random(),
                originalUrl: url,
                shortUrl: null,
                status: 'error',
                error: data.error || 'Failed to shorten URL',
                createdAt: new Date().toISOString(),
                clicks: 0
              };
            }

            return {
              id: data.id || Date.now() + Math.random(),
              originalUrl: url,
              shortUrl: data.shortUrl,
              status: 'success',
              createdAt: data.createdAt || new Date().toISOString(),
              clicks: data.clicks || 0
            };
          } catch (error) {
            return {
              id: Date.now() + Math.random(),
              originalUrl: url,
              shortUrl: null,
              status: 'error',
              error: (error as any).message || 'Network error',
              createdAt: new Date().toISOString(),
              clicks: 0
            };
          }
        });

        const batchResults = await Promise.all(batchPromises);
        processedResults.push(...batchResults);
        
        // Small delay between batches
        if (i + batchSize < validUrls.length) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      setResults(processedResults);
      
      const successCount = processedResults.filter(r => r.status === 'success').length;
      const errorCount = processedResults.filter(r => r.status === 'error').length;
      
      toast({
        title: "Mass Shortening Complete!",
        description: `Successfully processed ${successCount} URLs${errorCount > 0 ? `, ${errorCount} failed` : ''}.`,
      });

      // Notify other pages
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('link-created'));
      }
    } catch (error) {
      console.error('Mass shortening error:', error);
      toast({
        title: "Error",
        description: (error as any).message || "Failed to process URLs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Link copied to clipboard.",
    });
  };

  const exportResults = () => {
    const csvContent = [
      ['Original URL', 'Short URL', 'Status', 'Created At'],
      ...results.map(result => [
        result.originalUrl,
        result.shortUrl || 'Failed',
        result.status,
        new Date(result.createdAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shortened-links.csv';
    a.click();
    URL.revokeObjectURL(url);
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
          {/* <Package className="h-8 w-8 text-primary" /> */}
          Mass Shrinker
        </h1>
        <p className="text-foreground/70">
          Process multiple URLs at once with bulk shortening capabilities
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div variants={itemVariants}>
        <div className="flex space-x-1 bg-muted/50 p-1 rounded-lg w-fit">
          {[
            { id: 'manual', label: 'Manual Entry' /*, icon: Plus */ },
            { id: 'bulk', label: 'Bulk Text' /*, icon: FileText */ },
            { id: 'csv', label: 'CSV Upload' /*, icon: Upload */ }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-foreground/60 hover:text-foreground'
              }`}
            >
              {/* {tab.icon && <tab.icon className="h-4 w-4" />} */}
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Input Section */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>
              {activeTab === 'manual' && 'Manual URL Entry'}
              {activeTab === 'bulk' && 'Bulk Text Input'}
              {activeTab === 'csv' && 'CSV File Upload'}
            </CardTitle>
            <CardDescription>
              {activeTab === 'manual' && 'Add URLs one by one with individual control'}
              {activeTab === 'bulk' && 'Paste multiple URLs separated by new lines'}
              {activeTab === 'csv' && 'Upload a CSV file with URLs to process in bulk'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeTab === 'manual' && (
              <div className="space-y-4">
                {urls.map((url, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      type="url"
                      placeholder="https://example.com/long-url"
                      value={url}
                      onChange={(e) => updateUrl(index, e.target.value)}
                      className="flex-1"
                    />
                    {urls.length > 1 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeUrlField(index)}
                      >
                        {/* <Trash2 className="h-4 w-4" /> */}
                      </Button>
                    )}
                  </div>
                ))}
                
                <div className="flex gap-2">
                  <Button variant="outline" onClick={addUrlField}>
                    {/* <Plus className="h-4 w-4 mr-2" /> */}
                    Add URL
                  </Button>
                  <Button 
                    onClick={handleMassShorten}
                    disabled={isProcessing}
                    variant="gradient"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {/* <Package className="h-4 w-4 mr-2" /> */}
                        Shorten All URLs
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'bulk' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="bulkText">Paste URLs (one per line)</Label>
                  <Textarea
                    id="bulkText"
                    placeholder="https://example1.com/long-url&#10;https://example2.com/another-long-url&#10;https://example3.com/yet-another-url"
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    rows={8}
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" onClick={processBulkText}>
                    {/* <FileText className="h-4 w-4 mr-2" /> */}
                    Process Text
                  </Button>
                  <Button 
                    onClick={handleMassShorten}
                    disabled={isProcessing || urls.filter(u => u.trim()).length === 0}
                    variant="gradient"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {/* <Package className="h-4 w-4 mr-2" /> */}
                        Shorten All URLs
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'csv' && (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                  {/* <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" /> */}
                  <h3 className="text-lg font-medium mb-2">Upload CSV File</h3>
                  <p className="text-foreground/60 mb-4">
                    Upload a CSV file with URLs in the first column
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    id="csvUpload"
                  />
                  <label htmlFor="csvUpload">
                    <Button variant="outline" className="cursor-pointer">
                      {/* <Upload className="h-4 w-4 mr-2" /> */}
                      Choose CSV File
                    </Button>
                  </label>
                </div>
                
                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">CSV Format Requirements:</h4>
                  <ul className="text-sm text-foreground/70 space-y-1">
                    <li>• First column should contain URLs</li>
                    <li>• Headers are optional</li>
                    <li>• Maximum 1000 URLs per file</li>
                    <li>• Supported formats: .csv</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Results Section */}
      {results.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {/* <CheckCircle2 className="h-5 w-5 text-green-500" /> */}
                  Processing Results
                </CardTitle>
                <CardDescription>
                  {results.filter(r => r.status === 'success').length} of {results.length} URLs processed successfully
                </CardDescription>
              </div>
              <Button variant="outline" onClick={exportResults}>
                {/* <Download className="h-4 w-4 mr-2" /> */}
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Original URL</TableHead>
                      <TableHead>Short URL</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {results.map((result) => (
                      <TableRow key={result.id}>
                        <TableCell className="max-w-xs">
                          <div className="truncate" title={result.originalUrl}>
                            {result.originalUrl}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-mono text-sm text-primary">
                            {result.shortUrl}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {result.status === 'success' ? (
                              <>
                                {/* <CheckCircle2 className="h-4 w-4 text-green-500" /> */}
                                <span className="text-green-600 capitalize">{result.status}</span>
                              </>
                            ) : (
                              <>
                                {/* <AlertCircle className="h-4 w-4 text-red-500" /> */}
                                <span className="text-red-600 capitalize">{result.status}</span>
                              </>
                            )}
                          </div>
                          {result.status === 'error' && result.error && (
                            <div className="text-xs text-red-500 mt-1">{result.error}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.status === 'success' && result.shortUrl ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(result.shortUrl)}
                            >
                              {/* <Copy className="h-4 w-4" /> */}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Info Card */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {/* <AlertCircle className="h-5 w-5 text-blue-500" /> */}
              Mass Shrinker Features
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  {/* <Package className="h-5 w-5 text-primary mt-0.5" /> */}
                  <div>
                    <h3 className="font-medium">Bulk Processing</h3>
                    <p className="text-sm text-foreground/70">
                      Process up to 1000 URLs at once with our efficient bulk shortening system
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {/* <Upload className="h-5 w-5 text-primary mt-0.5" /> */}
                  <div>
                    <h3 className="font-medium">CSV Import/Export</h3>
                    <p className="text-sm text-foreground/70">
                      Import URLs from CSV files and export results for easy data management
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  {/* <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" /> */}
                  <div>
                    <h3 className="font-medium">Real-time Processing</h3>
                    <p className="text-sm text-foreground/70">
                      Watch your URLs get processed in real-time with live status updates
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {/* <Download className="h-5 w-5 text-primary mt-0.5" /> */}
                  <div>
                    <h3 className="font-medium">Instant Results</h3>
                    <p className="text-sm text-foreground/70">
                      Get immediate access to all shortened links with copy and export options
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