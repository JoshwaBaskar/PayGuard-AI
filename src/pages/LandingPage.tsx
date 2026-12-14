import { LandingNavbar } from '../components/landing/LandingNavbar';
import { HeroSection } from '../components/landing/HeroSection';
import { TrustTechnologySection } from '../components/landing/TrustTechnologySection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { HowItWorksSection } from '../components/landing/HowItWorksSection';
import { ProductShowcaseSection } from '../components/landing/ProductShowcaseSection';
import { SecuritySection } from '../components/landing/SecuritySection';
import { FinalCtaSection } from '../components/landing/FinalCtaSection';
import { LandingFooter } from '../components/landing/LandingFooter';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060D1C] flex flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <TrustTechnologySection />
        <FeaturesSection />
        <HowItWorksSection />
        <ProductShowcaseSection />
        <SecuritySection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
