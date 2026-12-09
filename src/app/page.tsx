import { OpeningAnimation } from "@/components/intro";
import {
  AnatomySection,
  CapabilitiesSection,
  ClosingSection,
  ColophonSection,
  DepthsSection,
  HeroSection,
  HowItWorksSection,
  TeamSection,
  TrustSection,
} from "@/components/landing";

export default function HomePage() {
  return (
    <>
      <OpeningAnimation />
      <HeroSection />
      <CapabilitiesSection />
      <HowItWorksSection />
      <AnatomySection />
      <DepthsSection />
      <TrustSection />
      <ColophonSection />
      <TeamSection />
      <ClosingSection />
    </>
  );
}
