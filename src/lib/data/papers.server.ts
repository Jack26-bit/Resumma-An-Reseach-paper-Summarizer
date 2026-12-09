import { createClient } from "@/lib/supabase/server";
import type { ApiResult, PaperStatus } from "@/lib/types";
import {
  createPaperWithClient,
  deletePaperWithClient,
  getPaperWithClient,
  getSignedPdfUrlWithClient,
  getSummariesWithClient,
  listPapersWithClient,
  updatePaperStatusWithClient,
} from "./core";
import type {
  CreatePaperInput,
  PaperListItem,
  PaperRow,
  SummaryRow,
  UpdatePaperStatusPatch,
} from "./types";

/** Server-side wrapper for `createPaper` using the request cookie Supabase client. */
export async function createPaper(
  input: CreatePaperInput = {},
): Promise<ApiResult<PaperRow>> {
  return createPaperWithClient(await createClient(), input);
}

/** Server-side wrapper for `listPapers` using the request cookie Supabase client. */
export async function listPapers(): Promise<ApiResult<PaperListItem[]>> {
  return listPapersWithClient(await createClient());
}

/** Server-side wrapper for `getPaper` using the request cookie Supabase client. */
export async function getPaper(id: string): Promise<ApiResult<PaperRow>> {
  return getPaperWithClient(await createClient(), id);
}

/** Server-side wrapper for `getSummaries` using the request cookie Supabase client. */
export async function getSummaries(
  paperId: string,
): Promise<ApiResult<SummaryRow[]>> {
  return getSummariesWithClient(await createClient(), paperId);
}

/** Server-side wrapper for `getSignedPdfUrl` (60-second TTL) using the request cookie Supabase client. */
export async function getSignedPdfUrl(
  paperId: string,
): Promise<ApiResult<string>> {
  return getSignedPdfUrlWithClient(await createClient(), paperId);
}

/** Server-side wrapper for `deletePaper` using the request cookie Supabase client. */
export async function deletePaper(
  id: string,
): Promise<ApiResult<{ id: string }>> {
  return deletePaperWithClient(await createClient(), id);
}

/** Server-side wrapper for `updatePaperStatus` using the request cookie Supabase client. */
export async function updatePaperStatus(
  paperId: string,
  status: PaperStatus,
  patch?: UpdatePaperStatusPatch,
): Promise<ApiResult<PaperRow>> {
  return updatePaperStatusWithClient(await createClient(), paperId, status, patch);
}
