import type { Depth, PaperSummary } from "@/lib/types";
import { getDepthOption } from "./depths";
import { SECTION_META } from "./sections";
import { collectIndexedEvidence } from "./summary-utils";

export interface MarkdownExportInput {
  title: string;
  authors: string[];
  year: string | null;
  depth: Depth;
  summary: PaperSummary;
}

/**
 * Formats a PaperSummary as clean Markdown with verbatim quotes and page numbers as footnotes.
 */
export function summaryToMarkdown({
  title,
  authors,
  year,
  depth,
  summary,
}: MarkdownExportInput): string {
  const depthName = getDepthOption(depth).name;
  const { items, indexByPointId } = collectIndexedEvidence(summary);
  const sectionByKey = new Map(summary.sections.map((s) => [s.key, s]));

  const lines: string[] = [];
  lines.push(`# ${title}`);

  const metaParts: string[] = [];
  if (authors.length > 0) metaParts.push(authors.join(", "));
  if (year) metaParts.push(year);
  metaParts.push(`${depthName} summary`);
  lines.push(metaParts.join(" · "));
  lines.push("");

  if (summary.unverifiedCount > 0) {
    lines.push(
      `> Note: ${summary.unverifiedCount} ${
        summary.unverifiedCount === 1 ? "quote" : "quotes"
      } could not be verified verbatim against the extracted PDF text.`,
    );
    lines.push("");
  }

  lines.push("## TL;DR");
  const tldrEntry = indexByPointId.get(summary.tldr.id);
  if (summary.tldr.provenance === "ai") {
    lines.push(`□ *[AI explanation]* ${summary.tldr.text}`);
  } else {
    lines.push(
      tldrEntry ? `${summary.tldr.text}[^${tldrEntry.index}]` : summary.tldr.text,
    );
  }
  lines.push("");

  for (const meta of SECTION_META) {
    const section = sectionByKey.get(meta.key);
    const points = section?.points ?? [];
    lines.push(`## § ${meta.number} ${meta.label}`);
    if (points.length === 0) {
      lines.push("_Not stated in this section._");
    } else {
      for (const point of points) {
        if (point.provenance === "ai") {
          lines.push(`- □ *[AI explanation]* ${point.text}`);
        } else {
          const entry = indexByPointId.get(point.id);
          lines.push(
            entry ? `- ${point.text}[^${entry.index}]` : `- ${point.text}`,
          );
        }
      }
    }
    lines.push("");
  }

  lines.push("## Key terms");
  if (summary.keyTerms.length > 0) {
    for (const term of summary.keyTerms) {
      lines.push(`- **${term.term}**: ${term.meaning}`);
    }
  } else {
    lines.push("_No key terms extracted at this depth._");
  }
  lines.push("");

  lines.push("## Not reported");
  lines.push("_The paper does not state this._");
  if (summary.notReported.length > 0) {
    for (const item of summary.notReported) {
      lines.push(`- — ${item}`);
    }
  } else {
    lines.push("_No missing items flagged._");
  }
  lines.push("");

  if (items.length > 0) {
    lines.push("## Footnotes");
    for (const item of items) {
      const pageLabel =
        item.evidence.page !== null ? `p. ${item.evidence.page}` : "p. —";
      const statusSuffix = item.evidence.verified ? "" : " (unverified)";
      lines.push(
        `[^${item.index}]: **${pageLabel}** (${item.sectionLabel}${statusSuffix}) — “${item.evidence.quote}”`,
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}
