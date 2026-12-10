import { Eyebrow } from "@/components/ui";
import { DEPTH_OPTIONS } from "@/components/paper/depths";

const AUDIENCE_BY_DEPTH = {
  skim: "For triage — deciding whether a paper merits a full read.",
  understand:
    "For careful reading — pairing the authors’ claims with plain-language context.",
  reproduce:
    "For implementation — auditing or rebuilding the authors’ experimental setup.",
} as const;

export function DepthsSection() {
  return (
    <section
      aria-labelledby="depths-heading"
      className="border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-[44rem]">
          <Eyebrow index="04 ·" label="Reading depths" />
          <h2
            id="depths-heading"
            className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
          >
            Choose how closely
            <br />
            you want to read.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 border-y-[length:var(--rule-hairline)] border-rule lg:grid-cols-3">
          {DEPTH_OPTIONS.map((depth, idx) => {
            const isDefault = depth.value === "understand";
            const borderClasses =
              idx === 0
                ? "border-b border-rule lg:border-b-0 lg:border-r"
                : idx === 1
                  ? "border-b border-rule lg:border-b-0 lg:border-r border-t-2 border-t-brass"
                  : "";

            return (
              <article
                key={depth.value}
                className={`flex flex-col justify-between p-6 sm:p-8 ${borderClasses} ${
                  isDefault ? "bg-surface" : "bg-bg"
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[2.25rem] leading-none text-ink">
                      {depth.roman}
                    </span>
                    {isDefault ? (
                      <span className="t-label text-oxblood">Default</span>
                    ) : null}
                  </div>

                  <h3 className="mt-5 font-serif text-[1.625rem] font-semibold leading-[1.2] text-ink [font-optical-sizing:auto]">
                    {depth.name}
                  </h3>

                  <p className="mt-2.5 font-serif text-[1.0625rem] leading-[1.55] text-graphite [font-optical-sizing:auto]">
                    {AUDIENCE_BY_DEPTH[depth.value]}
                  </p>
                </div>

                <ul className="mt-8 divide-y divide-rule border-t-[length:var(--rule-hairline)] border-rule">
                  {depth.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 py-3.5 font-sans text-[0.9375rem] leading-[1.5] text-ink"
                    >
                      <span aria-hidden="true" className="t-mono text-graphite">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
