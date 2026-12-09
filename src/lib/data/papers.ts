import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { ApiResult, PaperStatus } from "@/lib/types";
import {
  createPaperWithClient,
  deletePaperWithClient,
  getPaperWithClient,
  getSignedPdfUrlWithClient,
  getSummariesWithClient,
  listPapersWithClient,
  updatePaperStatusWithClient,
  uploadPaperPdfWithClient,
} from "./core";
import type {
  CreatePaperInput,
  PaperListItem,
  PaperRow,
  SummaryRow,
  UpdatePaperStatusPatch,
} from "./types";

export type {
  CreatePaperInput,
  PaperListItem,
  PaperRow,
  QuestionRow,
  SummaryRow,
  UpdatePaperStatusPatch,
} from "./types";
export { DEPTH_ORDER, MAX_PDF_BYTES, PAPERS_BUCKET } from "./types";

function resolveClient(client?: SupabaseClient): SupabaseClient {
  return client ?? createClient();
}

/** Creates a `papers` row with status `'uploaded'` for the signed-in user. */
export async function createPaper(
  input: CreatePaperInput = {},
  client?: SupabaseClient,
): Promise<ApiResult<PaperRow>> {
  return createPaperWithClient(resolveClient(client), input);
}

/**
 * Uploads a PDF directly from the browser to the private `"papers"` bucket at
 * `{user_id}/{paper_id}.pdf` (bypassing Vercel's 4.5 MB request limit) and
 * persists `file_path` on the paper row.
 */
export async function uploadPaperPdf(
  paperId: string,
  file: File,
  client?: SupabaseClient,
): Promise<ApiResult<PaperRow>> {
  return uploadPaperPdfWithClient(resolveClient(client), paperId, file);
}

/** Lists the current user's papers ordered newest first, including available summary depths. */
export async function listPapers(
  client?: SupabaseClient,
): Promise<ApiResult<PaperListItem[]>> {
  return listPapersWithClient(resolveClient(client));
}

/** Fetches a single paper owned by the current user. */
export async function getPaper(
  id: string,
  client?: SupabaseClient,
): Promise<ApiResult<PaperRow>> {
  return getPaperWithClient(resolveClient(client), id);
}

/** Fetches all generated summaries for a paper owned by the current user. */
export async function getSummaries(
  paperId: string,
  client?: SupabaseClient,
): Promise<ApiResult<SummaryRow[]>> {
  return getSummariesWithClient(resolveClient(client), paperId);
}

/** Generates a 60-second signed download URL for a paper's stored PDF. */
export async function getSignedPdfUrl(
  paperId: string,
  client?: SupabaseClient,
): Promise<ApiResult<string>> {
  return getSignedPdfUrlWithClient(resolveClient(client), paperId);
}

/** Removes the paper's PDF from Supabase Storage (if present), then deletes the `papers` row. */
export async function deletePaper(
  id: string,
  client?: SupabaseClient,
): Promise<ApiResult<{ id: string }>> {
  return deletePaperWithClient(resolveClient(client), id);
}

/** Updates a paper's processing status and optional extracted metadata or error message. */
export async function updatePaperStatus(
  paperId: string,
  status: PaperStatus,
  patch?: UpdatePaperStatusPatch,
  client?: SupabaseClient,
): Promise<ApiResult<PaperRow>> {
  return updatePaperStatusWithClient(
    resolveClient(client),
    paperId,
    status,
    patch,
  );
}
