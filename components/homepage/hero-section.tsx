"use client"

import { useState } from 'react'
import Link from 'next/link'
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import { Button } from '@/components/ui/button'
import { useSession } from 'next-auth/react'

export default function HeroSection() {
  const { data: session } = useSession()
  const [url, setUrl] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (session) {
      // Handle shortening for logged in users
      window.location.href = `/links?url=${encodeURIComponent(url)}`
    } else {
      // Redirect to signup for non-logged in users
      window.location.href = `/register?url=${encodeURIComponent(url)}`
    }
  }

  return (
    <div className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-4 pt-20 pb-16">
      {/* Gradient accents */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full filter blur-3xl opacity-50 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/10 rounded-full filter blur-3xl opacity-40 animate-pulse delay-1000"></div>
      
      {/* Main content */}
      <div className="relative z-10 max-w-5xl mx-auto">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-in fade-in slide-in-from-bottom-5 duration-700">
          <span className="block bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600 animated-gradient">
            Shorten Links & Earn Money
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100">
          Create shortened links in seconds and earn up to{' '}
          <span className="font-bold text-primary">$6 per 1,000 views</span>
        </p>
        
        <div className="bg-background/50 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm md:text-base inline-flex items-center mb-10 border border-primary/20 shadow-lg shadow-primary/5 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200">
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full mr-2">
            Highest CPM in Market
          </span>
          <span className="text-foreground/70 pr-2">Up to 3x more than competitors</span>
        </div>
        
        {/* URL shortener form */}
        <form 
          onSubmit={handleSubmit}
          className="relative max-w-3xl mx-auto w-full mb-10 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300"
        >
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="url"
              placeholder="Paste your long URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              className="flex-1 h-14 px-6 rounded-lg text-foreground bg-card border border-border/40 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all duration-200"
            />
            <Button 
              type="submit" 
              variant="gradient" 
              size="xl"
              className="h-14 group"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
            </Button>
          </div>
        </form>
        
        {/* Features preview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-5 duration-700 delay-400">
          {[
            { title: "High CPM", description: "$6 per 1K views" },
            { title: "Fast Payouts", description: "Get paid weekly" },
            { title: "Real-time Stats", description: "Track performance" },
            { title: "Referral Rewards", description: "Earn even more" },
          ].map((feature, index) => (
            <div 
              key={index}
              className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl px-4 py-5 text-center hover:border-primary/30 transition-all duration-300 scale-on-hover"
            >
              <h3 className="font-medium text-lg text-foreground">{feature.title}</h3>
              <p className="text-foreground/60 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}