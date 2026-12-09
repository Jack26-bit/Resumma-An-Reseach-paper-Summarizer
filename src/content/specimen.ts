import type { Depth, PaperSummary, SummaryPoint } from "@/lib/types";
import rawSpecimen from "./specimen.json";

export interface SpecimenRun {
  title: string;
  authors: string[];
  year: string;
  licence: string;
  link: string;
  depth: Depth;
  model: string;
  promptVersion: string;
  /** Optional full abstract text if exported into specimen.json. */
  abstract?: string;
  summary: PaperSummary;
}

export const SPECIMEN = rawSpecimen as SpecimenRun;

export function findSpecimenPoint(id: string): SummaryPoint | undefined {
  if (SPECIMEN.summary.tldr.id === id) {
    return SPECIMEN.summary.tldr;
  }
  for (const section of SPECIMEN.summary.sections) {
    const match = section.points.find((point) => point.id === id);
    if (match) return match;
  }
  return undefined;
}

