"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown } from 'lucide-react';
import { cn } from "@/lib/utils";
import { format } from 'date-fns'; // Import format for date

interface Announcement {
  id: number;
  date: string;
  title: string;
  details: string;
  listItems?: string[];
  link?: { text: string; href: string };
}

interface AnnouncementsSectionProps {
  announcements: Announcement[];
}

export default function AnnouncementsSection({ announcements }: AnnouncementsSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  const sectionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <motion.div variants={sectionVariants} initial="hidden" animate="visible">
      <Card>
        <CardHeader
          className="flex flex-row items-center justify-between cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          <CardTitle>Announcements</CardTitle>
          <Button variant="ghost" size="icon" aria-label={isOpen ? "Collapse announcements" : "Expand announcements"}>
            <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="h-5 w-5" />
            </motion.div>
          </Button>
        </CardHeader>
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="content"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                visible: { height: "auto", opacity: 1 },
                hidden: { height: 0, opacity: 0 },
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <CardContent className="pt-0">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    visible: { transition: { staggerChildren: 0.1 } },
                  }}
                >
                  {announcements.map((announcement) => (
                    <motion.div key={announcement.id} variants={itemVariants} className="mb-4 pb-4 border-b last:border-b-0">
                      <p className="text-sm text-muted-foreground mb-1">
                        {format(new Date(announcement.date), 'PPP p')}
                      </p>
                      <h3 className="text-lg font-semibold mb-1">{announcement.title}</h3>
                      <p className="text-sm text-foreground/80">{announcement.details}</p>
                      {announcement.listItems && announcement.listItems.length > 0 && (
                        <ul className="list-disc list-inside mt-2 text-sm text-foreground/80">
                          {announcement.listItems.map((item, index) => (
                            <li key={index}>{item}</li>
                          ))}
                        </ul>
                      )}
                      {announcement.link && ( // Added check for announcement.link
                        <p className="text-sm mt-2">
                          <a href={announcement.link.href} className="text-primary hover:underline">
                            {announcement.link.text}
                          </a>
                        </p>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
                {announcements.length === 0 && (
                  <p className="text-center text-muted-foreground">No announcements available.</p>
                )}
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
} 