import type { Depth, PaperStatus, PaperSummary, SummaryPoint } from "@/lib/types";

/** Private Supabase Storage bucket holding uploaded paper PDFs. */
export const PAPERS_BUCKET = "papers";

/** Maximum allowed PDF size in bytes (10 MB, matching storage.buckets). */
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Canonical order for displaying available reading depths. */
export const DEPTH_ORDER: readonly Depth[] = ["skim", "understand", "reproduce"];

/** Database row shape for `public.papers`. */
export interface PaperRow {
  id: string;
  user_id: string;
  title: string | null;
  authors: string[];
  year: string | null;
  file_path: string | null;
  file_size: number | null;
  page_count: number | null;
  status: PaperStatus;
  error: string | null;
  created_at: string;
}

/** Paper row enriched with the list of depths already summarized for that paper. */
export interface PaperListItem extends PaperRow {
  depths: Depth[];
}

/** Database row shape for `public.summaries`. */
export interface SummaryRow {
  id: string;
  paper_id: string;
  user_id: string;
  depth: Depth;
  content: PaperSummary;
  model: string | null;
  prompt_version: string | null;
  created_at: string;
}

/** Database row shape for `public.questions`. */
export interface QuestionRow {
  id: string;
  paper_id: string;
  user_id: string;
  question: string;
  answer: {
    answer: SummaryPoint[];
    notInPaper: boolean;
  };
  created_at: string;
}

/** Input accepted by `createPaper`. */
export interface CreatePaperInput {
  title?: string | null;
  fileSize?: number | null;
}

/** Optional metadata updates applied alongside a paper status change. */
export interface UpdatePaperStatusPatch {
  error?: string | null;
  title?: string | null;
  authors?: string[];
  year?: string | null;
  pageCount?: number | null;
}
