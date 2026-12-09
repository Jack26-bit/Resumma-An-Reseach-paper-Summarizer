import type { Evidence, PaperSummary, SummaryPoint } from "@/lib/types";
import { getSectionLabel } from "./sections";

export interface IndexedEvidence {
  index: number;
  pointId: string;
  sectionLabel: string;
  evidence: Evidence;
}

/**
 * Extracts all "paper" points with evidence in reading order (TL;DR followed by sections)
 * and assigns 1-based reference numerals across the page.
 */
export function collectIndexedEvidence(
  summary: PaperSummary,
): {
  items: IndexedEvidence[];
  indexByPointId: Map<string, IndexedEvidence>;
} {
  const items: IndexedEvidence[] = [];
  const indexByPointId = new Map<string, IndexedEvidence>();

  const pushPoint = (point: SummaryPoint, sectionLabel: string) => {
    if (point.provenance === "paper" && point.evidence) {
      const entry: IndexedEvidence = {
        index: items.length + 1,
        pointId: point.id,
        sectionLabel,
        evidence: point.evidence,
      };
      items.push(entry);
      indexByPointId.set(point.id, entry);
    }
  };

  pushPoint(summary.tldr, "TL;DR");

  for (const section of summary.sections) {
    const label = getSectionLabel(section.key);
    for (const point of section.points) {
      pushPoint(point, label);
    }
  }

  return { items, indexByPointId };
}
