import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t-[length:var(--rule-hairline)] border-rule bg-bg">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <h2 className="t-label text-graphite">Product</h2>
            <p className="font-display text-[22px] leading-none text-ink">
              {SITE.name}
            </p>
            <p className="font-serif text-[0.9375rem] leading-[1.5] text-graphite">
              {SITE.description}
            </p>
            <ul className="mt-1 flex flex-col gap-1.5">
              {SITE.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-sans text-[0.875rem] text-ink underline-offset-4 hover:text-oxblood hover:underline rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="t-label text-graphite">Project</h2>
            <p className="font-serif text-[0.9375rem] leading-[1.5] text-graphite">
              Every claim from a paper carries a verbatim quote and page
              reference verified against the PDF text.
            </p>
            <div>
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-sans text-[0.875rem] font-medium text-oxblood underline-offset-4 hover:underline rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
              >
                <span>Source repository</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="t-label text-graphite">Team</h2>
            <ul className="flex flex-col gap-2">
              {SITE.team.map((member) => (
                <li key={member.name} className="flex flex-col">
                  <span className="font-sans text-[0.875rem] font-medium text-ink">
                    {member.name}
                    {member.githubHandle ? (
                      <span className="t-mono ml-1.5 text-graphite">
                        @{member.githubHandle}
                      </span>
                    ) : null}
                  </span>
                  <span className="font-sans text-[0.8125rem] leading-[1.4] text-graphite">
                    {member.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="t-label text-graphite">Colophon</h2>
            <p className="font-serif text-[0.9375rem] leading-[1.5] text-graphite">
              Typeset in:
            </p>
            <dl className="flex flex-col gap-1.5">
              {SITE.colophonTypefaces.map((face) => (
                <div
                  key={face.role}
                  className="flex items-baseline justify-between gap-2 border-b-[length:var(--rule-hairline)] border-rule pb-1"
                >
                  <dt className="t-label text-graphite">{face.role}</dt>
                  <dd className="font-sans text-[0.8125rem] text-ink">
                    {face.family}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-1 font-serif text-[0.9375rem] leading-[1.5] text-ink">
              {SITE.builtBy}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
