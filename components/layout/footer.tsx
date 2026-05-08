import Link from 'next/link'
import LinkIcon from 'lucide-react/dist/esm/icons/link';
import Github from 'lucide-react/dist/esm/icons/github';
import Twitter from 'lucide-react/dist/esm/icons/twitter';
import Facebook from 'lucide-react/dist/esm/icons/facebook';

export default function Footer() {
  return (
    <footer className="bg-card/50 border-t border-border/20 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Logo and description */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <LinkIcon className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">ClipMyLink</span>
            </Link>
            <p className="text-foreground/70 mb-6">
              The highest-paying link shortener platform for creators and marketers.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-foreground/60 hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-foreground/60 hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-foreground/60 hover:text-primary transition-colors">
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="text-foreground/70 hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="text-foreground/70 hover:text-primary transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/cpm" className="text-foreground/70 hover:text-primary transition-colors">
                  CPM Rates
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-foreground/70 hover:text-primary transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-foreground/70 hover:text-primary transition-colors">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Resources */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Resources</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/help" className="text-foreground/70 hover:text-primary transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-foreground/70 hover:text-primary transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/api" className="text-foreground/70 hover:text-primary transition-colors">
                  API Documentation
                </Link>
              </li>
              <li>
                <Link href="/status" className="text-foreground/70 hover:text-primary transition-colors">
                  System Status
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Legal */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Legal</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/privacy" className="text-foreground/70 hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-foreground/70 hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-foreground/70 hover:text-primary transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/dmca" className="text-foreground/70 hover:text-primary transition-colors">
                  DMCA
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border/20 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-foreground/60 text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} ClipMyLink. All rights reserved.
          </p>
          <div className="flex items-center space-x-4">
            <span className="flex items-center text-foreground/60 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
              System Status: Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}