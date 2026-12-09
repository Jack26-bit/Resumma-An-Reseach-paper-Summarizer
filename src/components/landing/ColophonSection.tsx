import { Eyebrow } from "@/components/ui";

interface ColophonEntry {
  component: string;
  role: string;
}

const COLOPHON_ROWS: readonly ColophonEntry[] = [
  { component: "Next.js", role: "Pages and API" },
  { component: "Supabase", role: "Accounts, database and file storage" },
  { component: "Gemini API", role: "Reading and summarizing" },
  { component: "unpdf", role: "Checking quotes" },
  { component: "Vercel", role: "Hosting" },
];

export function ColophonSection() {
  return (
    <section
      aria-labelledby="colophon-heading"
      className="border-b-[length:var(--rule-hairline)] border-rule bg-bg"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="lg:col-span-5">
            <Eyebrow index="06 ·" label="Colophon" />
            <h2
              id="colophon-heading"
              className="mt-5 font-display text-[clamp(2.25rem,1.6rem+2.4vw,3.25rem)] font-normal leading-[1.08] tracking-[-0.01em] text-ink"
            >
              Built with
            </h2>
          </div>

          <div className="lg:col-span-7">
            <table className="w-full border-collapse border-y-[length:var(--rule-heavy)] border-ink text-left">
              <thead>
                <tr className="border-b-[length:var(--rule-hairline)] border-ink">
                  <th scope="col" className="py-3 pr-6 t-label text-graphite">
                    Instrument
                  </th>
                  <th scope="col" className="py-3 t-label text-graphite">
                    Responsibility
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {COLOPHON_ROWS.map((row) => (
                  <tr key={row.component}>
                    <td className="py-4 pr-6 font-serif text-[1.125rem] font-semibold leading-[1.4] text-ink [font-optical-sizing:auto]">
                      {row.component}
                    </td>
                    <td className="py-4 font-serif text-[1.0625rem] leading-[1.5] text-graphite [font-optical-sizing:auto]">
                      {row.role}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

