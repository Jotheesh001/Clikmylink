"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Calendar from 'lucide-react/dist/esm/icons/calendar';
import Copy from 'lucide-react/dist/esm/icons/copy';
import Edit from 'lucide-react/dist/esm/icons/edit';
import Eye from 'lucide-react/dist/esm/icons/eye';
import LinkIcon from 'lucide-react/dist/esm/icons/link';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2';
import { format } from "date-fns";

interface Link {
  id: string;
  title: string;
  url: string;
  shortUrl: string;
  createdAt: string;
  domain: string;
}

export default function LinksPage() {
  const [links, setLinks] = useState<Link[]>([
    {
      id: "q0ULEhiC",
      title: "INTERNSHIP CERTIFICATE.pdf - Google Drive",
      url: "https://drive.google.com/file/d/1O0eVNUXcfrGayjB8ApeZheacW8Sd7Qd1/view?usp=sharing",
      shortUrl: "https://en.shrinke.me/q0ULEhiC",
      createdAt: "5/2/25, 7:59 AM",
      domain: "en.shrinke.me"
    },
    // Add more sample links here
  ]);

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    // You can add a toast notification here
  };

  const handleHide = (id: string) => {
    if (confirm("Are you sure?")) {
      setLinks(links.filter(link => link.id !== id));
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Filter Form */}
      <Card className="p-4">
        <form className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Input placeholder="Alias" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Advertising Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">Banner Advertisement</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Input placeholder="Title, Desc. or URL" />
          </div>
          <Button type="submit">Filter</Button>
          <Button variant="ghost">Reset</Button>
        </form>
      </Card>

      {/* Links List */}
      <div className="space-y-4">
        {links.map((link) => (
          <Card key={link.id} className="p-4">
            <div className="space-y-2">
              <h4 className="text-lg font-medium">
                <a href={link.shortUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  <LinkIcon className="inline-block h-4 w-4 mr-1" />
                  {link.title}
                </a>
              </h4>
              <p className="text-sm text-muted-foreground">
                <Calendar className="inline-block h-4 w-4 mr-1" />
                {link.createdAt} -{" "}
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {new URL(link.url).hostname.toUpperCase()}
                </a>
              </p>
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex-1 min-w-[200px]">
                  <div className="flex">
                    <Input
                      value={link.shortUrl}
                      readOnly
                      className="rounded-r-none"
                      onFocus={(e) => e.target.select()}
                    />
                    <Button
                      variant="outline"
                      className="rounded-l-none border-l-0"
                      onClick={() => handleCopy(link.shortUrl)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href={`/links/edit/${link.id}`}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </a>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleHide(link.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Hide
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center">
        <nav className="flex items-center gap-1">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm" className="bg-primary text-primary-foreground">
            1
          </Button>
          <Button variant="outline" size="sm">
            2
          </Button>
          <Button variant="outline" size="sm">
            3
          </Button>
          <Button variant="outline" size="sm">
            4
          </Button>
          <Button variant="outline" size="sm">
            5
          </Button>
          <span className="px-2">...</span>
          <Button variant="outline" size="sm">
            185
          </Button>
          <Button variant="outline" size="sm">
            186
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </nav>
      </div>
    </div>
  );
} 