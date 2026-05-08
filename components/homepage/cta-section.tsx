"use client"

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import Sparkles from 'lucide-react/dist/esm/icons/sparkles';
import { Button } from '@/components/ui/button'

export default function CTASection() {
  const router = useRouter()
  
  return (
    <section className="py-20 px-4 relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent animate-gradient-shift -z-10"></div>
      
      {/* Decorative particles */}
      <div className="absolute top-10 left-1/4 w-2 h-2 bg-primary rounded-full animate-ping"></div>
      <div className="absolute bottom-20 right-1/3 w-3 h-3 bg-primary rounded-full animate-ping animation-delay-1000"></div>
      
      <motion.div 
        className="max-w-4xl mx-auto text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
      >
        <Sparkles className="h-12 w-12 text-primary mx-auto mb-6" />
        
        <h2 className="text-3xl md:text-5xl font-bold mb-6">
          Ready to Start Earning?
        </h2>
        
        <p className="text-xl text-foreground/70 mb-10 max-w-2xl mx-auto">
          Join thousands of creators already monetizing their links with the highest CPM rates in the industry
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="gradient"
            size="lg"
            className="group text-lg shadow-xl shadow-primary/10"
            onClick={() => router.push('/register')}
          >
            Start Earning Now
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            className="text-lg border-primary/30"
            onClick={() => router.push('/how-it-works')}
          >
            Learn More
          </Button>
        </div>
        
        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-foreground/60">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
            <span>1,000+ Creators</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
            <span>$500,000+ Paid Out</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
            <span>Weekly Payments</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
            <span>5-Minute Setup</span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}