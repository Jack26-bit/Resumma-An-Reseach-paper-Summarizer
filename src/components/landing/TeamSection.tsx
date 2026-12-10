import { Eyebrow } from "@/components/ui";
import { SITE } from "@/lib/site";

export function TeamSection() {
  return (
    <section
      aria-labelledby="team-heading"
      className="border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-[44rem]">
          <Eyebrow index="07 ·" label="Contributors" />
          <h2
            id="team-heading"
            className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
          >
            The team
          </h2>
        </div>

        <ul className="mt-12 divide-y divide-rule border-y-[length:var(--rule-hairline)] border-rule">
          {SITE.team.map((member) => (
            <li
              key={member.name}
              className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:py-5"
            >
              <span className="font-serif text-[1.125rem] font-semibold leading-[1.4] text-ink [font-optical-sizing:auto] sm:col-span-4">
                {member.name}
              </span>
              <span className="t-label text-graphite sm:col-span-5">
                {member.role}
              </span>
              <span className="sm:col-span-3 sm:text-right">
                {member.githubHandle ? (
                  <a
                    href={`https://github.com/${member.githubHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="t-mono text-oxblood underline-offset-4 hover:underline rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
                  >
                    @{member.githubHandle} →
                  </a>
                ) : (
                  <span className="t-mono text-graphite">
                    TODO: handle in site.ts
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-6 font-serif text-[1rem] leading-[1.55] text-graphite [font-optical-sizing:auto]">
          Inspired by{" "}
          <a
            href="https://github.com/Jack26-bit/ResearchBridge"
            target="_blank"
            rel="noopener noreferrer"
            className="text-oxblood underline underline-offset-4 hover:opacity-85 rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
          >
            ResearchBridge
          </a>{" "}
          by Jack26-bit (TODO: add author name).
        </p>
      </div>
    </section>
  );
}

