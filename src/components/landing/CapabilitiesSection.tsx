import { Eyebrow } from "@/components/ui";

interface CapabilityItem {
  index: string;
  title: string;
  description: string;
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    index: "01",
    title: "Structured summaries",
    description:
      "Every paper is organized into six fixed sections — problem, method, data, results, limitations, and future work — with missing details listed explicitly as not reported.",
  },
  {
    index: "02",
    title: "Quotes checked against the PDF",
    description:
      "Each claim from the paper carries a verbatim quote of up to 25 words and a page number, checked against the extracted PDF text; unverified claims stay visible with a warning.",
  },
  {
    index: "03",
    title: "Three reading depths",
    description:
      "Choose Skim, Understand, or Reproduce depending on whether you need the core argument, plain-language context, or exact experimental parameters.",
  },
  {
    index: "04",
    title: "Ask the paper",
    description:
      "Ask follow-up questions in a correspondence view answered from the extracted pages only, complete with inline reference numerals and marginal sidenotes.",
  },
];

export function CapabilitiesSection() {
  return (
    <section
      id="about"
      aria-labelledby="capabilities-heading"
      className="scroll-mt-8 border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-[44rem]">
          <Eyebrow index="01 ·" label="Capabilities" />
          <h2
            id="capabilities-heading"
            className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
          >
            Everything a reader needs.
            <br />
            Nothing taken on faith.
          </h2>
        </div>

        <ol className="mt-12 grid grid-cols-1 border-y-[length:var(--rule-hairline)] border-rule md:grid-cols-2">
          {CAPABILITIES.map((item, idx) => {
            const cellClasses = [
              idx === 0
                ? "border-b border-rule md:border-r md:pr-8"
                : "",
              idx === 1 ? "border-b border-rule md:pl-8" : "",
              idx === 2
                ? "border-b md:border-b-0 border-rule md:border-r md:pr-8"
                : "",
              idx === 3 ? "md:pl-8" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <li
                key={item.index}
                className={`flex flex-col gap-3 py-7 sm:py-8 ${cellClasses}`}
              >
                <span className="t-mono text-graphite">{item.index}</span>
                <h3 className="font-serif text-[1.5rem] font-semibold leading-[1.3] text-ink [font-optical-sizing:auto]">
                  {item.title}
                </h3>
                <p className="max-w-[46ch] font-serif text-[1.0625rem] leading-[1.55] text-graphite [font-optical-sizing:auto]">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

