"use client";

import { motion } from "framer-motion";
import Zap from 'lucide-react/dist/esm/icons/zap';
import Package from 'lucide-react/dist/esm/icons/package';
import Code from 'lucide-react/dist/esm/icons/code';
import Key from 'lucide-react/dist/esm/icons/key';
import Bookmark from 'lucide-react/dist/esm/icons/bookmark';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import Wrench from 'lucide-react/dist/esm/icons/wrench';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

const tools = [
  {
    icon: Zap,
    title: "Quick Link",
    description: "Instantly shorten URLs with automatically generated aliases",
    href: "/dashboard/tools/quick",
    color: "text-yellow-500",
    features: ["Instant creation", "Auto-generated aliases", "Full analytics"]
  },
  {
    icon: Package,
    title: "Mass Shrinker",
    description: "Upload CSV or paste multiple URLs for bulk shortening",
    href: "/dashboard/tools/mass",
    color: "text-blue-500",
    features: ["CSV upload", "Bulk processing", "Export results"]
  },
  {
    icon: Code,
    title: "Full Page Script",
    description: "JavaScript snippet to auto-shorten all outbound links",
    href: "/dashboard/tools/script",
    color: "text-green-500",
    features: ["Auto-shortening", "Easy integration", "Customizable"]
  },
  {
    icon: Key,
    title: "Developers API",
    description: "API access for programmatic link shortening and analytics",
    href: "/dashboard/tools/api",
    color: "text-purple-500",
    features: ["REST API", "Authentication", "Rate limiting"]
  },
  {
    icon: Bookmark,
    title: "Bookmarklet",
    description: "One-click browser bookmarklet for instant link shortening",
    href: "/dashboard/tools/bookmarklet",
    color: "text-orange-500",
    features: ["Browser integration", "One-click shortening", "Cross-platform"]
  }
];

export default function ToolsPage() {
  return (
    <motion.div
      className="space-y-6 max-w-6xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Wrench className="h-8 w-8 text-primary" />
          Tools
        </h1>
        <p className="text-foreground/70">
          Powerful tools to enhance your link shortening workflow
        </p>
      </motion.div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool, index) => (
          <motion.div key={index} variants={itemVariants}>
            <Card className="h-full hover:border-primary/50 transition-all duration-300 group">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <tool.icon className={`h-8 w-8 ${tool.color}`} />
                  <CardTitle className="text-xl">{tool.title}</CardTitle>
                </div>
                <CardDescription className="text-base">
                  {tool.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {tool.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm text-foreground/70">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <Link href={tool.href}>
                  <Button 
                    variant="outline" 
                    className="w-full group-hover:border-primary/50 group-hover:text-primary transition-colors"
                  >
                    Open Tool
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Additional Info */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle>Tool Usage Tips</CardTitle>
            <CardDescription>
              Get the most out of your ClipMyLink tools
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">🚀 Quick Link</h3>
                  <p className="text-sm text-foreground/70">
                    Perfect for social media posts and quick sharing. No need to think of custom aliases.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">📦 Mass Shrinker</h3>
                  <p className="text-sm text-foreground/70">
                    Ideal for email campaigns and bulk content creation. Supports CSV import/export.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">🔧 Full Page Script</h3>
                  <p className="text-sm text-foreground/70">
                    Automatically monetize all external links on your website with one script.
                  </p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">🔑 API Access</h3>
                  <p className="text-sm text-foreground/70">
                    Integrate ClipMyLink into your applications and automate your workflow.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">🔖 Bookmarklet</h3>
                  <p className="text-sm text-foreground/70">
                    Add to your browser bookmarks for instant shortening while browsing.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">💡 Pro Tip</h3>
                  <p className="text-sm text-foreground/70">
                    Combine multiple tools for maximum efficiency. Use API for automation and bookmarklet for manual tasks.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}