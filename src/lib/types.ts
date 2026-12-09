/** How deep the summary should go: quick overview, conceptual understanding, or implementation detail. */
export type Depth = "skim" | "understand" | "reproduce";

/** Where a claim comes from: directly stated by the paper's authors ("paper") or explained by the AI ("ai"). */
export type Provenance = "paper" | "ai";

/** Supporting citation from the PDF for a "paper" claim: a short verbatim quote, its 1-based page number, and whether the server matched it in the PDF text. */
export type Evidence = {
  quote: string;
  page: number | null;
  verified: boolean;
};

/** A single bullet point in a summary or answer; "paper" points must include evidence, while "ai" explanations do not. */
export type SummaryPoint = {
  id: string;
  text: string;
  provenance: Provenance;
  evidence: Evidence | null;
};

/** The fixed set of editorial sections that organize a paper summary. */
export type SectionKey =
  | "problem"
  | "method"
  | "data"
  | "results"
  | "limitations"
  | "future_work";

/** One named section of a summary containing its ordered list of claims and explanations. */
export type SummarySection = {
  key: SectionKey;
  points: SummaryPoint[];
};

/** The complete structured summary returned for a paper at a chosen reading depth. */
export type PaperSummary = {
  title: string | null;
  authors: string[];
  year: string | null;
  tldr: SummaryPoint;
  sections: SummarySection[];
  keyTerms: { term: string; meaning: string }[];
  notReported: string[];
  unverifiedCount: number;
};

/** Processing lifecycle state of an uploaded paper record. */
export type PaperStatus = "uploaded" | "summarizing" | "ready" | "failed";

/** Standard structured error returned by API routes with a machine-readable code and user-safe message. */
export type ApiError = {
  code:
    | "UNAUTHORIZED"
    | "NOT_FOUND"
    | "TOO_LARGE"
    | "RATE_LIMITED"
    | "AI_FAILED"
    | "NO_TEXT"
    | "BAD_INPUT";
  message: string;
};

/** Discriminated union returned by every API route so callers handle success and failure explicitly. */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
