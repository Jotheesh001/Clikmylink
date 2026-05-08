"use client";

import { motion } from "framer-motion";
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import UserPlus from 'lucide-react/dist/esm/icons/user-plus';
import LinkIcon from 'lucide-react/dist/esm/icons/link'; // aliased as LinkIcon
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign';
import Clock from 'lucide-react/dist/esm/icons/clock';
import Shield from 'lucide-react/dist/esm/icons/shield';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up';
import { Button } from "@/components/ui/button";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useRouter } from "next/navigation";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
};

const steps = [
  {
    number: "01",
    icon: <UserPlus className="h-12 w-12 text-primary" />,
    title: "Create Your Account",
    description: "Sign up in seconds with your email or Google account. No credit card required, completely free to start.",
    features: ["Instant verification", "Secure authentication", "Free forever plan"]
  },
  {
    number: "02", 
    icon: <LinkIcon className="h-12 w-12 text-primary" />,
    title: "Shorten & Share Links",
    description: "Paste any long URL and get a shortened link instantly. Share it anywhere - social media, emails, or websites.",
    features: ["Custom short URLs", "Bulk link creation", "QR code generation"]
  },
  {
    number: "03",
    icon: <DollarSign className="h-12 w-12 text-primary" />,
    title: "Earn Money & Track Analytics",
    description: "Get paid $6 per 1,000 views with real-time analytics. Track clicks, locations, and optimize your earnings.",
    features: ["$6 CPM rate", "Real-time analytics", "Weekly payouts"]
  }
];

const benefits = [
  {
    icon: <Clock className="h-8 w-8 text-primary" />,
    title: "5-Minute Setup",
    description: "Get started earning in under 5 minutes"
  },
  {
    icon: <Shield className="h-8 w-8 text-primary" />,
    title: "Bot Protection",
    description: "Advanced filtering ensures real human clicks"
  },
  {
    icon: <TrendingUp className="h-8 w-8 text-primary" />,
    title: "Highest CPM",
    description: "Industry-leading $6 per 1,000 views"
  }
];

export default function HowItWorksPage() {
  const router = useRouter();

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
              How It{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-green-600">
                Works
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-foreground/70 mb-8 max-w-2xl mx-auto">
              A simple 3-step guide to start earning money with your links
            </p>
            <div className="bg-background/50 backdrop-blur-sm px-4 py-2 rounded-full text-sm md:text-base inline-flex items-center border border-primary/20 shadow-lg shadow-primary/5">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full mr-2">
                ⚡ Quick Start
              </span>
              <span className="text-foreground/70">Ready in under 5 minutes</span>
            </div>
          </motion.div>
        </section>

        {/* Steps Section */}
        <section className="py-20 px-4">
          <motion.div
            className="max-w-6xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="grid lg:grid-cols-3 gap-8 md:gap-12">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="relative"
                >
                  {/* Connection line for desktop */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent z-0" />
                  )}
                  
                  <div className="bg-card/50 backdrop-blur-sm border border-border/30 rounded-2xl p-8 hover:border-primary/50 transition-all duration-300 relative z-10 h-full">
                    {/* Step number */}
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      {step.number}
                    </div>
                    
                    <div className="mb-6 pt-4">
                      {step.icon}
                    </div>
                    
                    <h3 className="text-2xl font-bold mb-4">{step.title}</h3>
                    <p className="text-foreground/70 mb-6 leading-relaxed">
                      {step.description}
                    </p>
                    
                    <ul className="space-y-2">
                      {step.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center text-sm text-foreground/80">
                          <div className="w-2 h-2 bg-primary rounded-full mr-3" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 px-4 bg-card/30">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose ClipMyLink?
            </h2>
            <p className="text-xl text-foreground/70 mb-12">
              Built for creators who want the best earning potential
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  className="bg-background/50 backdrop-blur-sm border border-border/30 rounded-xl p-6 hover:border-primary/50 transition-all duration-300"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                >
                  <div className="mb-4">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-foreground/70">{benefit.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <motion.div
            className="max-w-4xl mx-auto text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Start Earning?
            </h2>
            <p className="text-xl text-foreground/70 mb-10">
              Join thousands of creators already making money with their links
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="gradient"
                size="lg"
                className="group text-lg shadow-xl shadow-primary/10"
                onClick={() => router.push('/register')}
              >
                Get Started Now
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                className="text-lg border-primary/30"
                onClick={() => router.push('/cpm')}
              >
                Learn About CPM
              </Button>
            </div>
            
            <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-4 text-foreground/60">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
                <span>No Setup Fees</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
                <span>Instant Payouts</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-primary/30 rounded-full mr-2"></div>
                <span>24/7 Support</span>
              </div>
            </div>
          </motion.div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}