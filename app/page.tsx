import Header from '@/components/layout/header'
import Footer from '@/components/layout/footer'
import HeroSection from '@/components/homepage/hero-section'
import FeaturesSection from '@/components/homepage/features-section'
import CpmComparisonSection from '@/components/homepage/cpm-comparison'
import CTASection from '@/components/homepage/cta-section'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow">
        <HeroSection />
        <FeaturesSection />
        <CpmComparisonSection />
        <CTASection />
      </div>
      <Footer />
    </main>
  );
}