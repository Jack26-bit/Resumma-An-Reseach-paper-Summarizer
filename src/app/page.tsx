import {
  AnatomySection,
  CapabilitiesSection,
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
    </>
  );
}
