import type { Depth } from "@/lib/types";

export interface DepthOption {
  value: Depth;
  roman: "I" | "II" | "III";
  name: string;
  description: string;
  items: string[];
}

export const DEPTH_OPTIONS: readonly DepthOption[] = [
  {
    value: "skim",
    roman: "I",
    name: "Skim",
    description:
      "A brisk editorial digest for deciding whether the paper belongs in your reading pile.",
    items: [
      "TL;DR plus one quoted claim per section",
      "Under 200 words across the whole summary",
      "Missing sections logged in Not reported",
    ],
  },
  {
    value: "understand",
    roman: "II",
    name: "Understand",
    description:
      "Conceptual clarity across every section, pairing author claims with plain-language explanations.",
    items: [
      "2–4 verified claims per section with page refs",
      "Inline AI explanations marked with □",
      "Glossary of key domain terms",
    ],
  },
  {
    value: "reproduce",
    roman: "III",
    name: "Reproduce",
    description:
      "Methodological and implementation detail needed to audit or rebuild the authors’ setup.",
    items: [
      "Datasets, splits, and preprocessing details",
      "Hyperparameters, metrics, and hardware",
      "Omitted implementation facts listed explicitly",
    ],
  },
] as const;

export function getDepthOption(depth: Depth): DepthOption {
  const found = DEPTH_OPTIONS.find((option) => option.value === depth);
  return found ?? DEPTH_OPTIONS[1];
}
