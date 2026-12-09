import Link from "next/link";
import { Note } from "./Note";

export interface SidenoteProps {
  /** Optional 1-based reference number matching the inline RefNumeral. */
  index?: number;
  /** Section heading shown in small caps (e.g. "Method", "Results"). */
  section: string;
  /** Verbatim quote from the paper (rendered in Source Serif italic inside curly quotes). */
  quote: string;
  /** 1-based PDF page number, or null if not available. */
  page: number | null;
  /** Whether the server matched the quote verbatim in the extracted PDF text. */
  verified: boolean;
  /** Highlights the sidenote hairline in brass when paired claim/numeral is hovered or active. */
  active?: boolean;
  /** Optional click handler for opening the source drawer. */
  onSeeInPaper?: () => void;
  /** Optional href if "See in paper" navigates via URL instead of a button callback. */
  seeInPaperHref?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  id?: string;
  className?: string;
}

/**
 * Marginal evidence card showing the source section, page number, verbatim quote, link to the paper drawer,
 * and an explicit warning Note when the quote could not be verified.
 */
export function Sidenote({
  index,
  section,
  quote,
  page,
  verified,
  active = false,
  onSeeInPaper,
  seeInPaperHref,
  onMouseEnter,
  onMouseLeave,
  id,
  className = "",
}: SidenoteProps) {
  const pageText = page !== null ? `p. ${page}` : "p. —";
  const linkClass =
    "inline-flex items-center gap-1.5 font-sans text-[0.8125rem] font-medium text-oxblood underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 rounded-[var(--radius-2)] cursor-pointer";

  return (
    <aside
      id={id}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`flex flex-col gap-2 border-l-[length:var(--rule-hairline)] pl-3.5 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] ${
        active ? "border-brass" : "border-rule"
      } ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="t-label text-graphite">
          {index !== undefined ? (
            <span className="t-mono mr-2 text-graphite">[{index}]</span>
          ) : null}
          {section}
        </span>
        <span className="t-mono shrink-0 text-graphite">{pageText}</span>
      </div>

      <blockquote className="font-serif text-[0.9375rem] italic leading-[1.55] text-ink">
        {`“${quote}”`}
      </blockquote>

      {seeInPaperHref ? (
        <div>
          <Link href={seeInPaperHref} className={linkClass}>
            <span>See in paper</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      ) : onSeeInPaper ? (
        <div>
          <button type="button" onClick={onSeeInPaper} className={linkClass}>
            <span>See in paper</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}

      {!verified ? (
        <Note variant="warning" title="Unverified quote" className="mt-1">
          This quote could not be matched verbatim against the extracted PDF
          text.
        </Note>
      ) : null}
    </aside>
  );
}
