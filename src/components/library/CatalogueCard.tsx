import Link from "next/link";
import { buttonClassName } from "@/components/ui";
import type { PaperListItem } from "@/lib/data/papers";
import {
  formatAuthors,
  formatCallNumber,
  formatSpecLine,
  getStatusPresentation,
} from "./format";
import styles from "./library.module.css";

export interface CatalogueCardProps {
  paper: PaperListItem;
  justSettled?: boolean;
  onSettled?: (paperId: string) => void;
  onDelete?: (paper: PaperListItem) => void;
  className?: string;
}

/**
 * Rare-books catalogue card for a single paper in the library grid.
 * Renders a 2px radius surface panel, mono call number, Source Serif 20px title,
 * authors, small-caps metadata, available depths, and a 2px status rule.
 */
export function CatalogueCard({
  paper,
  justSettled = false,
  onSettled,
  onDelete,
  className = "",
}: CatalogueCardProps) {
  const callNumber = formatCallNumber(paper);
  const statusMeta = getStatusPresentation(paper.status);
  const specLine = formatSpecLine(paper);
  const authorsLine = formatAuthors(paper.authors);
  const titleText = paper.title?.trim() || "Untitled paper";
  const depthsText =
    paper.depths.length > 0
      ? paper.depths.map((depth) => depth.toUpperCase()).join(" · ")
      : "No summaries yet";

  return (
    <article
      onAnimationEnd={() => {
        if (justSettled && onSettled) {
          onSettled(paper.id);
        }
      }}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-2)] border border-rule bg-surface transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:border-ink ${justSettled ? styles.cardSettle : ""} ${className}`}
    >
      <div className="flex flex-1 flex-col justify-between gap-5 p-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className={`t-label ${statusMeta.textClass}`}>
              {statusMeta.label}
            </span>
            <span className="t-mono shrink-0 text-graphite">
              {callNumber}
            </span>
          </div>

          <h2 className="font-serif text-[20px] leading-[1.3] font-semibold text-ink line-clamp-3">
            <Link
              href={`/paper/${paper.id}`}
              className="rounded-[var(--radius-2)] after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2 group-hover:text-oxblood transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)]"
            >
              {titleText}
            </Link>
          </h2>

          <p className="font-sans text-[0.875rem] leading-[1.45] text-graphite">
            {authorsLine}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3 border-t-[length:var(--rule-hairline)] border-rule pt-3">
          <div className="flex flex-col gap-1">
            <p className="t-label text-graphite">{specLine}</p>
            <p className="t-label text-ink">{depthsText}</p>
          </div>
          {onDelete ? (
            <button
              type="button"
              aria-label={`Remove ${titleText}`}
              onClick={() => onDelete(paper)}
              className={buttonClassName({
                variant: "quiet",
                size: "sm",
                className:
                  "relative z-10 shrink-0 text-graphite hover:text-oxblood",
              })}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`h-[2px] w-full ${statusMeta.ruleClass}`}
      />
    </article>
  );
}
