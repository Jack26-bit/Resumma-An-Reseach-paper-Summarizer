import { Rule } from "@/components/ui";
import { SummarizeCta } from "./SummarizeCta";

export function ClosingSection() {
  return (
    <section aria-labelledby="closing-heading" className="bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <Rule variant="ornament" className="mb-12 sm:mb-14" />

        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <h2
            id="closing-heading"
            className="font-display text-[clamp(2.75rem,1.9rem+3.2vw,4.5rem)] font-normal leading-[1.04] tracking-[-0.01em] text-ink"
          >
            Bring a paper.
          </h2>
          <SummarizeCta />
        </div>
      </div>
    </section>
  );
}

