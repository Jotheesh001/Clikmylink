"use client"

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Link as LinkIcon, 
  DollarSign, 
  Users, 
  ChevronRight
} from 'lucide-react'
import Shield from 'lucide-react/dist/esm/icons/shield';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
}

export default function FeaturesSection() {
  // Track which feature is hovered for enhanced animations
  const [activeFeature, setActiveFeature] = useState<number | null>(null)
  
  const features = [
    {
      icon: <LinkIcon className="h-12 w-12 text-primary" />,
      title: "Instant Link Shortening",
      description: "Create short, branded links in seconds. Customize your URLs or use our automatic generator."
    },
    {
      icon: <BarChart3 className="h-12 w-12 text-primary" />,
      title: "Detailed Analytics",
      description: "Track clicks, locations, devices, and referrers in real-time with our intuitive dashboard."
    },
    {
      icon: <DollarSign className="h-12 w-12 text-primary" />,
      title: "Industry-Leading CPM",
      description: "Earn $6 per 1,000 views - up to 3x higher than competitors like AdFly or Shrinkme."
    },
    {
      icon: <Users className="h-12 w-12 text-primary" />,
      title: "Referral Program",
      description: "Invite friends and earn 10% of their earnings for life. Grow your network, grow your income."
    },
    {
      icon: <Shield className="h-12 w-12 text-primary" />,
      title: "Advanced Protection",
      description: "LinkGuard technology blocks bots and ensures you get paid for real human clicks only."
    },
    {
      icon: <TrendingUp className="h-12 w-12 text-primary" />,
      title: "Weekly Payouts",
      description: "Request withdrawals anytime after reaching the $5 minimum. Get paid via PayPal or crypto."
    }
  ]

  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600">
              ClipMyLink
            </span>
            ?
          </h2>
          <p className="text-xl text-foreground/70 max-w-2xl mx-auto">
            Our platform offers the highest earnings and most powerful tools for link monetization
          </p>
        </div>
        
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              className={`bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-6 hover:border-primary/50 transition-all duration-300 ${
                activeFeature === index ? 'border-primary/50 shadow-lg shadow-primary/5' : ''
              }`}
              variants={itemVariants}
              onMouseEnter={() => setActiveFeature(index)}
              onMouseLeave={() => setActiveFeature(null)}
              whileHover={{ 
                y: -5,
                transition: { type: 'spring', stiffness: 300 }
              }}
            >
              <div className="mb-5 relative">
                {feature.icon}
                <div className={`absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full transition-all duration-300 ${
                  activeFeature === index ? 'animate-ping' : 'opacity-0'
                }`}></div>
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-foreground/70 mb-4">{feature.description}</p>
              <div className={`text-primary flex items-center text-sm font-medium transition-all duration-300 ${
                activeFeature === index ? 'opacity-100' : 'opacity-0'
              }`}>
                Learn more <ChevronRight className="ml-1 w-4 h-4" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}