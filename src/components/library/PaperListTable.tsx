import Link from "next/link";
import { buttonClassName } from "@/components/ui";
import type { PaperListItem } from "@/lib/data/papers";
import {
  formatAddedDate,
  formatAuthors,
  getStatusPresentation,
} from "./format";

export interface PaperListTableProps {
  papers: PaperListItem[];
  onDelete?: (paper: PaperListItem) => void;
}

/**
 * Journal-style booktabs table for dense library scanning:
 * heavy 2px top and bottom rules, 1px hairline under thead, no vertical lines,
 * no zebra stripes, tabular monospace dates and numbers.
 */
export function PaperListTable({ papers, onDelete }: PaperListTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border-t-[length:var(--rule-heavy)] border-b-[length:var(--rule-heavy)] border-ink text-left">
        <thead>
          <tr className="border-b-[length:var(--rule-hairline)] border-rule">
            <th scope="col" className="t-label py-3 pr-4 text-graphite">
              Title
            </th>
            <th scope="col" className="t-label py-3 pr-4 text-graphite">
              Authors
            </th>
            <th scope="col" className="t-label py-3 pr-4 text-graphite">
              Year
            </th>
            <th scope="col" className="t-label py-3 pr-4 text-graphite">
              Pages
            </th>
            <th scope="col" className="t-label py-3 pr-4 text-graphite">
              Status
            </th>
            <th scope="col" className="t-label py-3 text-right text-graphite">
              Added
            </th>
            {onDelete ? (
              <th scope="col" className="t-label py-3 pl-4 text-right text-graphite">
                <span className="sr-only">Actions</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-rule/50">
          {papers.map((paper) => {
            const titleText = paper.title?.trim() || "Untitled paper";
            const statusMeta = getStatusPresentation(paper.status);

            return (
              <tr key={paper.id} className="align-baseline">
                <td className="min-w-[220px] py-3.5 pr-4">
                  <Link
                    href={`/paper/${paper.id}`}
                    className="font-serif text-[1rem] leading-[1.35] font-semibold text-ink transition-colors duration-[var(--duration-fast)] ease-[var(--ease-in)] hover:text-oxblood rounded-[var(--radius-2)] focus-visible:outline-2 focus-visible:outline-oxblood focus-visible:outline-offset-2"
                  >
                    {titleText}
                  </Link>
                </td>
                <td className="min-w-[160px] py-3.5 pr-4 font-sans text-[0.875rem] leading-[1.4] text-graphite">
                  {formatAuthors(paper.authors)}
                </td>
                <td className="t-mono whitespace-nowrap py-3.5 pr-4 text-graphite">
                  {paper.year?.trim() || "—"}
                </td>
                <td className="t-mono whitespace-nowrap py-3.5 pr-4 text-graphite">
                  {paper.page_count !== null ? paper.page_count : "—"}
                </td>
                <td className="whitespace-nowrap py-3.5 pr-4">
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2 w-2 rounded-[var(--radius-0)] ${statusMeta.ruleClass}`}
                    />
                    <span className={`t-label ${statusMeta.textClass}`}>
                      {statusMeta.label}
                    </span>
                  </span>
                </td>
                <td className="t-mono whitespace-nowrap py-3.5 text-right text-graphite">
                  {formatAddedDate(paper.created_at)}
                </td>
                {onDelete ? (
                  <td className="whitespace-nowrap py-3.5 pl-4 text-right">
                    <button
                      type="button"
                      aria-label={`Remove ${titleText}`}
                      onClick={() => onDelete(paper)}
                      className={buttonClassName({
                        variant: "quiet",
                        size: "sm",
                        className: "text-graphite hover:text-oxblood",
                      })}
                    >
                      Remove
                    </button>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
