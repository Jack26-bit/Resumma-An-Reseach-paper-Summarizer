import { Eyebrow } from "@/components/ui";
import { findSpecimenPoint } from "@/content/specimen";
import { AnatomyDiagram } from "./AnatomyDiagram";

export function AnatomySection() {
  const paperPoint = findSpecimenPoint("method-1");
  const aiPoint = findSpecimenPoint("method-2");

  if (!paperPoint || !aiPoint) {
    return null;
  }

  return (
    <section
      aria-labelledby="anatomy-heading"
      className="border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-[44rem]">
          <Eyebrow index="03 ·" label="Anatomy of a summary point" />
          <h2
            id="anatomy-heading"
            className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
          >
            Read the margins.
          </h2>
        </div>

        <AnatomyDiagram paperPoint={paperPoint} aiPoint={aiPoint} />
      </div>
    </section>
  );
}

