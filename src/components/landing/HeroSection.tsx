import { Eyebrow, buttonClassName } from "@/components/ui";
import { EvidenceTrail } from "./EvidenceTrail";
import { SummarizeCta } from "./SummarizeCta";

interface DesignFact {
  figure: string;
  label: string;
}

const DESIGN_FACTS: readonly DesignFact[] = [
  { figure: "3", label: "Reading depths" },
  { figure: "25", label: "Words max per quote" },
  { figure: "10\u00A0MB", label: "PDF limit" },
  { figure: "0", label: "Unchecked claims hidden" },
];

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 pt-12 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8 lg:pt-20 lg:pb-16">
        <div className="max-w-[46rem]">
          <Eyebrow index="00 ·" label="A research paper summarizer" />

          <h1
            id="hero-heading"
            className="mt-6 font-display text-[clamp(3.5rem,2.1rem+4.5vw,6rem)] font-normal leading-[1.02] tracking-[-0.01em] text-ink"
          >
            Every summary,
            <br />
            footnoted.
          </h1>

          <p className="mt-6 max-w-[54ch] font-serif text-[1.25rem] leading-[1.55] text-graphite [font-optical-sizing:auto]">
            Upload a paper. Read what it says, what it leaves out, and exactly
            where it says it.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <SummarizeCta />
            <a
              href="#how-it-works"
              className={buttonClassName({ variant: "secondary", size: "md" })}
            >
              See an example
            </a>
          </div>
        </div>

        <EvidenceTrail />
      </div>

      <div className="border-t-[length:var(--rule-hairline)] border-rule">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 lg:grid-cols-4">
            {DESIGN_FACTS.map((item, idx) => {
              const cellClasses = [
                idx === 0
                  ? "pl-0 pr-4 sm:pr-6 lg:pl-0 lg:pr-6 border-b border-r lg:border-b-0 border-rule"
                  : "",
                idx === 1
                  ? "pl-4 pr-0 sm:pl-6 lg:px-6 border-b lg:border-b-0 lg:border-r border-rule"
                  : "",
                idx === 2
                  ? "pl-0 pr-4 sm:pr-6 lg:px-6 border-r border-rule"
                  : "",
                idx === 3
                  ? "pl-4 pr-0 sm:pl-6 lg:pl-6 lg:pr-0"
                  : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div
                  key={item.label}
                  className={`flex flex-col justify-between py-6 ${cellClasses}`}
                >
                  <dt className="order-2 mt-2 t-label text-graphite">
                    {item.label}
                  </dt>
                  <dd className="order-1 font-mono text-[1.75rem] font-normal leading-[1.15] tracking-[-0.01em] text-ink [font-variant-numeric:tabular-nums_lining-nums] sm:text-[2rem]">
                    {item.figure}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
