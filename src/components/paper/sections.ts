import type { SectionKey } from "@/lib/types";

export interface SectionMeta {
  key: SectionKey;
  number: number;
  label: string;
}

export const SECTION_META: readonly SectionMeta[] = [
  { key: "problem", number: 1, label: "Problem" },
  { key: "method", number: 2, label: "Method" },
  { key: "data", number: 3, label: "Data" },
  { key: "results", number: 4, label: "Results" },
  { key: "limitations", number: 5, label: "Limitations" },
  { key: "future_work", number: 6, label: "Future work" },
] as const;

export function getSectionLabel(key: SectionKey): string {
  return SECTION_META.find((s) => s.key === key)?.label ?? key;
}

export function getSectionNumber(key: SectionKey): number {
  return SECTION_META.find((s) => s.key === key)?.number ?? 0;
}
