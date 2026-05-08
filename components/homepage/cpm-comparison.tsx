"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3';
import Info from 'lucide-react/dist/esm/icons/info';
import Check from 'lucide-react/dist/esm/icons/check';
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down';
import X from 'lucide-react/dist/esm/icons/x';

export default function CpmComparisonSection() {
  const [expanded, setExpanded] = useState(false)
  
  const competitors = [
    {
      name: "ClipMyLink",
      cpm: 6.00,
      features: [
        { name: "Custom URLs", available: true },
        { name: "Real-time Analytics", available: true },
        { name: "Bot Protection", available: true },
        { name: "Weekly Payouts", available: true },
        { name: "Referral Program", available: true },
      ],
      isUs: true
    },
    {
      name: "ShrinkMe",
      cpm: 2.50,
      features: [
        { name: "Custom URLs", available: true },
        { name: "Real-time Analytics", available: false },
        { name: "Bot Protection", available: false },
        { name: "Weekly Payouts", available: false },
        { name: "Referral Program", available: true },
      ],
      isUs: false
    },
    {
      name: "Adf.ly",
      cpm: 4.00,
      features: [
        { name: "Custom URLs", available: false },
        { name: "Real-time Analytics", available: true },
        { name: "Bot Protection", available: true },
        { name: "Weekly Payouts", available: false },
        { name: "Referral Program", available: true },
      ],
      isUs: false
    },
    {
      name: "Linkvertise",
      cpm: 3.00,
      features: [
        { name: "Custom URLs", available: true },
        { name: "Real-time Analytics", available: true },
        { name: "Bot Protection", available: false },
        { name: "Weekly Payouts", available: false },
        { name: "Referral Program", available: true },
      ],
      isUs: false
    }
  ]
  
  // Calculate max CPM for bar scaling
  const maxCpm = Math.max(...competitors.map(c => c.cpm))
  
  return (
    <section className="py-16 px-4 bg-card/50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Highest CPM in the Market
          </h2>
          <p className="text-xl text-foreground/70 max-w-2xl mx-auto">
            Compare our rates and features with leading competitors
          </p>
        </div>
        
        <div className="bg-background rounded-xl border border-border/30 p-6 md:p-8 shadow-xl">
          {/* CPM Comparison Chart */}
          <div className="mb-10">
            <h3 className="text-xl font-semibold mb-6 flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-primary" />
              CPM Comparison ($ per 1,000 views)
            </h3>
            
            <div className="space-y-6">
              {competitors.map((competitor, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${competitor.isUs ? 'text-primary' : 'text-foreground'}`}>
                      {competitor.name}
                    </span>
                    <span className={`font-bold ${competitor.isUs ? 'text-primary' : 'text-foreground'}`}>
                      ${competitor.cpm.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="h-8 w-full bg-muted rounded-full overflow-hidden relative">
                    <motion.div
                      className={`h-full rounded-full ${
                        competitor.isUs 
                          ? 'bg-gradient-to-r from-green-500 to-green-600' 
                          : 'bg-muted-foreground/40'
                      }`}
                      initial={{ width: 0 }}
                      whileInView={{ 
                        width: `${(competitor.cpm / maxCpm) * 100}%`,
                        transition: { duration: 1, ease: "easeOut", delay: index * 0.2 }
                      }}
                      viewport={{ once: true }}
                    />
                    
                    {competitor.isUs && (
                      <div className="absolute top-0 right-2 h-full flex items-center">
                        <span className="text-xs font-semibold bg-white/10 backdrop-blur-sm text-white px-2 py-0.5 rounded-full">
                          Highest Rate
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Feature Comparison Toggle */}
          <div>
            <button 
              className="w-full flex items-center justify-between py-3 px-4 bg-muted/50 rounded-lg hover:bg-muted/80 transition-colors duration-200"
              onClick={() => setExpanded(!expanded)}
            >
              <span className="font-medium flex items-center">
                <Info className="mr-2 h-4 w-4 text-primary" />
                Compare All Features
              </span>
              <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
            </button>
            
            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-6 overflow-x-auto">
                    <table className="min-w-full">
                      <thead>
                        <tr>
                          <th className="text-left pb-4 pl-4">Feature</th>
                          {competitors.map((competitor, index) => (
                            <th 
                              key={index} 
                              className={`text-center pb-4 ${competitor.isUs ? 'text-primary' : ''}`}
                            >
                              {competitor.name}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {/* Get all feature names from the first competitor */}
                        {competitors[0].features.map((feature, featureIndex) => (
                          <tr key={featureIndex} className="border-t border-border/20">
                            <td className="py-4 pl-4 text-foreground/80">{feature.name}</td>
                            {competitors.map((competitor, competitorIndex) => {
                              const hasFeature = competitor.features[featureIndex].available
                              return (
                                <td key={competitorIndex} className="py-4 text-center">
                                  {hasFeature ? (
                                    <Check className={`h-5 w-5 mx-auto ${competitor.isUs ? 'text-primary' : 'text-green-500/70'}`} />
                                  ) : (
                                    <X className="h-5 w-5 mx-auto text-destructive/70" />
                                  )}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                        {/* Add CPM row */}
                        <tr className="border-t border-border/20">
                          <td className="py-4 pl-4 text-foreground/80">CPM Rate</td>
                          {competitors.map((competitor, index) => (
                            <td 
                              key={index} 
                              className={`py-4 text-center font-semibold ${competitor.isUs ? 'text-primary' : ''}`}
                            >
                              ${competitor.cpm.toFixed(2)}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}