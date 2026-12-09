import type { PaperListItem } from "@/lib/data/papers";
import type { PaperStatus } from "@/lib/types";

export interface StatusPresentation {
  label: string;
  textClass: string;
  ruleClass: string;
}

const STATUS_MAP: Record<PaperStatus, StatusPresentation> = {
  uploaded: {
    label: "Uploaded",
    textClass: "text-graphite",
    ruleClass: "bg-rule",
  },
  summarizing: {
    label: "Summarizing",
    textClass: "text-ink",
    ruleClass: "bg-brass",
  },
  ready: {
    label: "Ready",
    textClass: "text-verdigris",
    ruleClass: "bg-verdigris",
  },
  failed: {
    label: "Failed",
    textClass: "text-oxblood",
    ruleClass: "bg-oxblood",
  },
};

/** Returns accessible status label and token classes for a paper status. */
export function getStatusPresentation(status: PaperStatus): StatusPresentation {
  return STATUS_MAP[status];
}

/** Builds the mono call number, e.g. `"2024 · 3F2A9C"`, from year and paper UUID. */
export function formatCallNumber(paper: Pick<PaperListItem, "id" | "year" | "created_at">): string {
  const yearPart =
    paper.year?.trim() ||
    String(new Date(paper.created_at).getUTCFullYear());
  const shortId = paper.id.replace(/-/g, "").slice(0, 6).toUpperCase();
  return `${yearPart} · ${shortId}`;
}

/** Formats up to 3 authors, appending `"et al."` when more are present. */
export function formatAuthors(authors: string[]): string {
  const cleaned = authors.map((a) => a.trim()).filter(Boolean);
  if (cleaned.length === 0) {
    return "Authors not listed";
  }
  if (cleaned.length <= 3) {
    return cleaned.join(", ");
  }
  return `${cleaned.slice(0, 3).join(", ")} et al.`;
}

/** Formats byte counts using a non-breaking space before the unit. */
export function formatFileSize(bytes: number | null): string | null {
  if (bytes === null || bytes < 0) return null;
  if (bytes < 1024 * 100) {
    return `${Math.max(1, Math.round(bytes / 1024))}\u00A0KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)}\u00A0MB`;
}

/** Formats the small-caps spec line, e.g. `"FULL TEXT · 12 PAGES · 2.4 MB"`. */
export function formatSpecLine(
  paper: Pick<PaperListItem, "file_path" | "page_count" | "file_size">,
): string {
  const parts: string[] = [paper.file_path ? "Full text" : "Pending PDF"];

  if (paper.page_count !== null && paper.page_count > 0) {
    parts.push(
      `${paper.page_count}\u00A0${paper.page_count === 1 ? "page" : "pages"}`,
    );
  }

  const size = formatFileSize(paper.file_size);
  if (size) {
    parts.push(size);
  }

  return parts.join(" · ");
}

/** Formats ISO timestamps into a concise mono date (`YYYY-MM-DD`). */
export function formatAddedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toISOString().slice(0, 10);
}
