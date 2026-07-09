import { LandingNav, LandingFooter } from "@/components/landing/landing-nav";
import {
  LandingHero,
  LandingFeatures,
  LandingHowItWorks,
  LandingPricing,
  LandingFaq,
  LandingCta,
} from "@/components/landing/landing-sections";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <LandingNav />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingPricing />
        <LandingFaq />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
