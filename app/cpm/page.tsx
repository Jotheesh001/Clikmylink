"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import Calculator from 'lucide-react/dist/esm/icons/calculator';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import Globe from 'lucide-react/dist/esm/icons/globe';
import Users from 'lucide-react/dist/esm/icons/users';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign';
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3';
import Info from 'lucide-react/dist/esm/icons/info';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useRouter } from "next/navigation";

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
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
};

const cpmRates = [
  { country: "United States", rate: 6.45, flag: "🇺🇸" },
  { country: "United Kingdom", rate: 5.50, flag: "🇬🇧" },
  { country: "Canada", rate: 5.00, flag: "🇨🇦" },
  { country: "Australia", rate: 4.80, flag: "🇦🇺" },
  { country: "Germany", rate: 4.50, flag: "🇩🇪" },
  { country: "France", rate: 4.20, flag: "🇫🇷" },
  { country: "India", rate: 6.00, flag: "🇮🇳" },
  { country: "Brazil", rate: 2.00, flag: "🇧🇷" },
  { country: "Greenland", rate: 8.75, flag: "🇬🇱" },
  { country: "Mexico", rate: 6.26, flag: "🇲🇽" },
];

const features = [
  {
    icon: <Globe className="h-8 w-8 text-primary" />,
    title: "Global Coverage",
    description: "Earn from visitors worldwide with region-specific rates"
  },
  {
    icon: <TrendingUp className="h-8 w-8 text-primary" />,
    title: "Real-time Tracking",
    description: "Monitor your earnings and performance in real-time"
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "Quality Traffic",
    description: "Advanced bot protection ensures genuine human clicks"
  }
];

export default function CPMPage() {
  const router = useRouter();
  const [views, setViews] = useState(1000);
  const [selectedCountry, setSelectedCountry] = useState(cpmRates[0]);
  
  const calculateEarnings = () => {
    return ((views / 1000) * selectedCountry.rate).toFixed(2);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow pt-20">
        {/* Hero Section */}
        <section className="py-20 px-4 text-center">
          <motion.div
            className="max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              CPM{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600">
                Explained
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-foreground/70 mb-8 max-w-2xl mx-auto">
              Understanding Cost Per Mille and how you earn with every click
            </p>
            <div className="bg-background/50 backdrop-blur-sm px-4 py-2 rounded-full text-sm md:text-base inline-flex items-center border border-primary/20 shadow-lg shadow-primary/5">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full mr-2">
                💰 High Rates
              </span>
              <span className="text-foreground/70">Up to $12 per 1,000 views</span>
            </div>
          </motion.div>
        </section>

        {/* What is CPM Section */}
        <section className="py-20 px-4">
          <motion.div
            className="max-w-6xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div variants={itemVariants}>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  What is CPM?
                </h2>
                <div className="space-y-6">
                  <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-6">
                    <h3 className="text-xl font-semibold mb-3 flex items-center">
                      <Info className="h-5 w-5 text-primary mr-2" />
                      Definition
                    </h3>
                    <p className="text-foreground/70 leading-relaxed">
                      CPM stands for "Cost Per Mille" (mille = thousand in Latin). It's the amount you earn for every 1,000 views or clicks on your shortened links.
                    </p>
                  </div>
                  
                  <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-6">
                    <h3 className="text-xl font-semibold mb-3 flex items-center">
                      <Calculator className="h-5 w-5 text-primary mr-2" />
                      How It's Calculated
                    </h3>
                    <p className="text-foreground/70 leading-relaxed mb-3">
                      Your earnings = (Total Views ÷ 1,000) × CPM Rate
                    </p>
                    <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                      <p className="text-sm text-primary font-medium">
                        Example: 5,000 views × $6 CPM = $30 earned
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-6">
                    <h3 className="text-xl font-semibold mb-3 flex items-center">
                      <TrendingUp className="h-5 w-5 text-primary mr-2" />
                      Why It Matters
                    </h3>
                    <p className="text-foreground/70 leading-relaxed">
                      Higher CPM rates mean more money for the same amount of traffic. ClipMyLink offers industry-leading rates to maximize your earning potential.
                    </p>
                  </div>
                </div>
              </motion.div>
              
              <motion.div variants={itemVariants}>
                <Card className="bg-card/50 backdrop-blur-sm border-border/30">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calculator className="h-5 w-5 text-primary mr-2" />
                      CPM Calculator
                    </CardTitle>
                    <CardDescription>
                      Calculate your potential earnings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Number of Views
                      </label>
                      <input
                        type="number"
                        value={views}
                        onChange={(e) => setViews(Number(e.target.value))}
                        className="w-full px-4 py-3 bg-background border border-border/50 rounded-lg focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none"
                        min="1"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Country/Region
                      </label>
                      <select
                        value={selectedCountry.country + selectedCountry.rate}
                        onChange={(e) => {
                          const country = cpmRates.find(
                            c => c.country + c.rate === e.target.value
                          );
                          if (country) setSelectedCountry(country);
                        }}
                        className="w-full px-4 py-3 bg-background border border-border/50 rounded-lg focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none"
                      >
                        {cpmRates.map((country) => (
                          <option key={country.country + country.rate} value={country.country + country.rate}>
                            {country.flag} {country.country} - ${country.rate}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                      <div className="text-center">
                        <p className="text-sm text-foreground/70 mb-1">Estimated Earnings</p>
                        <p className="text-3xl font-bold text-primary">
                          ${calculateEarnings()}
                        </p>
                        <p className="text-xs text-foreground/60 mt-1">
                          Based on {views.toLocaleString()} views at ${selectedCountry.rate} CPM
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* CPM Rates Table */}
        <section className="py-20 px-4 bg-card/30">
          <motion.div
            className="max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                CPM Rates by Country
              </h2>
              <p className="text-xl text-foreground/70">
                Earn different rates based on your audience location
              </p>
            </div>
            
            <Card className="bg-background/50 backdrop-blur-sm border-border/30">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border/20">
                        <th className="text-left p-4 font-semibold">Country</th>
                        <th className="text-right p-4 font-semibold">CPM Rate</th>
                        <th className="text-right p-4 font-semibold">Per 10K Views</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cpmRates.map((country, index) => (
                        <motion.tr
                          key={country.country}
                          className="border-b border-border/10 hover:bg-primary/5 transition-colors"
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          viewport={{ once: true }}
                        >
                          <td className="p-4">
                            <div className="flex items-center">
                              <span className="text-2xl mr-3">{country.flag}</span>
                              <span className="font-medium">{country.country}</span>
                            </div>
                          </td>
                          <td className="p-4 text-right font-semibold text-primary">
                            ${country.rate.toFixed(2)}
                          </td>
                          <td className="p-4 text-right text-foreground/70">
                            ${(country.rate * 10).toFixed(2)}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            <p className="text-center text-sm text-foreground/60 mt-6">
              * Rates are updated regularly based on market conditions and advertiser demand
            </p>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4">
          <motion.div
            className="max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Maximize Your CPM Earnings
              </h2>
              <p className="text-xl text-foreground/70">
                Features designed to boost your revenue potential
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-xl p-6 text-center hover:border-primary/50 transition-all duration-300"
                  whileHover={{ y: -5 }}
                >
                  <div className="mb-4 flex justify-center">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-foreground/70">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 bg-card/30">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Start Earning with High CPM Rates
            </h2>
            <p className="text-xl text-foreground/70 mb-10">
              Join ClipMyLink today and start earning industry-leading rates for your traffic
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
                How It Works
              </Button>
            </div>
            
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-primary mb-1">$6+</div>
                <div className="text-sm text-foreground/60">Average CPM</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary mb-1">24/7</div>
                <div className="text-sm text-foreground/60">Real-time Tracking</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary mb-1">Weekly</div>
                <div className="text-sm text-foreground/60">Payouts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-primary mb-1">$5</div>
                <div className="text-sm text-foreground/60">Minimum Payout</div>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}