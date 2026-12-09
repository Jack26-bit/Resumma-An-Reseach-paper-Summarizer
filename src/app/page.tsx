import {
  AnatomySection,
  CapabilitiesSection,
  DepthsSection,
  HeroSection,
  HowItWorksSection,
} from "@/components/landing";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CapabilitiesSection />
      <HowItWorksSection />
      <AnatomySection />
      <DepthsSection />
    </>
  );
}
