import "server-only";

import { extractText } from "unpdf";
import type {
  ApiError,
  Evidence,
  PaperSummary,
  SummaryPoint,
} from "@/lib/types";
import type {
  RawEvidence,
  RawPaperSummary,
  RawSummaryPoint,
} from "./schema";

export type ExtractedPdfPages = {
  totalPages: number;
  pages: string[];
  hasText: boolean;
};

export type VerifySummaryResult = {
  summary: PaperSummary;
  warning: ApiError | null;
};

const LIGATURE_MAP: Record<string, string> = {
  "\uFB00": "ff",
  "\uFB01": "fi",
  "\uFB02": "fl",
  "\uFB03": "ffi",
  "\uFB04": "ffl",
};

/**
 * Normalizes PDF or quote text for substring matching:
 * lowercases, expands common typographic ligatures, removes soft hyphens,
 * joins words broken by line-end hyphenation, unifies quotes and dashes,
 * and collapses whitespace.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\uFB00-\uFB04]/g, (ch) => LIGATURE_MAP[ch] ?? ch)
    .replace(/\u00AD/g, "")
    .replace(/([a-z0-9])-\s*[\r\n]+\s*([a-z0-9])/g, "$1$2")
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extracts raw text per page (0-indexed array, where index 0 is PDF page 1) using unpdf. */
export async function extractPdfPages(
  pdfBytes: Uint8Array | ArrayBuffer
): Promise<ExtractedPdfPages> {
  const bytes =
    pdfBytes instanceof ArrayBuffer
      ? new Uint8Array(pdfBytes)
      : new Uint8Array(pdfBytes);

  const { totalPages, text } = await extractText(bytes, {
    mergePages: false,
  });

  const hasText = text.some((pageText) => normalize(pageText).length > 0);
  return { totalPages, pages: text, hasText };
}

/**
 * Verifies a single "paper" evidence quote against pre-normalized page texts.
 * Checks the claimed 1-based page first; if not found, searches all pages and
 * corrects the page number when matched elsewhere.
 */
export function verifyEvidence(
  evidence: RawEvidence,
  normalizedPages: string[]
): Evidence {
  const normQuote = normalize(evidence.quote);
  if (!normQuote || normalizedPages.length === 0) {
    return {
      quote: evidence.quote,
      page: evidence.page,
      verified: false,
    };
  }

  const claimedPage = evidence.page;
  if (
    claimedPage !== null &&
    claimedPage >= 1 &&
    claimedPage <= normalizedPages.length &&
    normalizedPages[claimedPage - 1].includes(normQuote)
  ) {
    return {
      quote: evidence.quote,
      page: claimedPage,
      verified: true,
    };
  }

  const matchedIndex = normalizedPages.findIndex((pageText) =>
    pageText.includes(normQuote)
  );
  if (matchedIndex !== -1) {
    return {
      quote: evidence.quote,
      page: matchedIndex + 1,
      verified: true,
    };
  }

  return {
    quote: evidence.quote,
    page: evidence.page,
    verified: false,
  };
}

/** Verifies all points in a list against pre-normalized page texts, returning verified points and unverified count. */
export function verifyPoints(
  points: RawSummaryPoint[],
  normalizedPages: string[]
): { points: SummaryPoint[]; unverifiedCount: number } {
  let unverifiedCount = 0;

  const verifiedPoints = points.map((point): SummaryPoint => {
    if (point.provenance === "ai") {
      return {
        id: point.id,
        text: point.text,
        provenance: "ai",
        evidence: null,
      };
    }

    const evidence = verifyEvidence(point.evidence, normalizedPages);
    if (!evidence.verified) {
      unverifiedCount += 1;
    }

    return {
      id: point.id,
      text: point.text,
      provenance: "paper",
      evidence,
    };
  });

  return { points: verifiedPoints, unverifiedCount };
}

/**
 * Verifies every "paper" point in a raw summary against extracted PDF pages.
 * Returns NO_TEXT as a warning if the PDF has no extractable text layer.
 */
export function verifySummary(
  raw: RawPaperSummary,
  pages: string[]
): VerifySummaryResult {
  const normalizedPages = pages.map(normalize);
  const hasText = normalizedPages.some((p) => p.length > 0);

  const tldrResult = verifyPoints([raw.tldr], normalizedPages);
  let unverifiedCount = tldrResult.unverifiedCount;

  const sections = raw.sections.map((section) => {
    const sectionResult = verifyPoints(section.points, normalizedPages);
    unverifiedCount += sectionResult.unverifiedCount;
    return {
      key: section.key,
      points: sectionResult.points,
    };
  });

  const summary: PaperSummary = {
    title: raw.title,
    authors: raw.authors,
    year: raw.year,
    tldr: tldrResult.points[0],
    sections,
    keyTerms: raw.keyTerms,
    notReported: raw.notReported,
    unverifiedCount,
  };

  const warning: ApiError | null = hasText
    ? null
    : {
        code: "NO_TEXT",
        message:
          "This PDF has no extractable text layer (it may be scanned), so quotes cannot be checked.",
      };

  return { summary, warning };
}
