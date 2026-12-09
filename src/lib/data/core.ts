import type { SupabaseClient } from "@supabase/supabase-js";
import type { ApiError, ApiResult, Depth, PaperStatus } from "@/lib/types";
import {
  type CreatePaperInput,
  DEPTH_ORDER,
  MAX_PDF_BYTES,
  PAPERS_BUCKET,
  type PaperListItem,
  type PaperRow,
  type SummaryRow,
  type UpdatePaperStatusPatch,
} from "./types";

const VALID_STATUSES: ReadonlySet<PaperStatus> = new Set([
  "uploaded",
  "summarizing",
  "ready",
  "failed",
]);

function ok<T>(data: T): ApiResult<T> {
  return { ok: true, data };
}

function fail<T>(code: ApiError["code"], message: string): ApiResult<T> {
  return { ok: false, error: { code, message } };
}

function mapPostgrestError<T>(
  error: { code?: string; message?: string },
  fallback: string,
): ApiResult<T> {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (code === "42501" || message.includes("jwt") || message.includes("auth")) {
    return fail("UNAUTHORIZED", "Please sign in to access your papers.");
  }

  if (code === "PGRST116") {
    return fail("NOT_FOUND", "Paper not found.");
  }

  return fail("BAD_INPUT", fallback);
}

async function requireUserId(
  supabase: SupabaseClient,
): Promise<ApiResult<string>> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return fail("UNAUTHORIZED", "Please sign in to continue.");
  }

  return ok(user.id);
}

function isPdfFile(file: File): boolean {
  if (file.type === "application/pdf") {
    return true;
  }
  return file.type === "" && file.name.toLowerCase().endsWith(".pdf");
}

function normalizeDepths(raw: unknown): Depth[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const present = new Set<Depth>();
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      "depth" in item &&
      typeof item.depth === "string"
    ) {
      const depth = item.depth as Depth;
      if (DEPTH_ORDER.includes(depth)) {
        present.add(depth);
      }
    }
  }
  return DEPTH_ORDER.filter((d) => present.has(d));
}

export async function createPaperWithClient(
  supabase: SupabaseClient,
  input: CreatePaperInput,
): Promise<ApiResult<PaperRow>> {
  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const fileSize = input.fileSize ?? null;
  if (fileSize !== null) {
    if (!Number.isInteger(fileSize) || fileSize < 0) {
      return fail("BAD_INPUT", "File size must be a non-negative integer.");
    }
    if (fileSize > MAX_PDF_BYTES) {
      return fail("TOO_LARGE", "PDF files must be 10 MB or smaller.");
    }
  }

  const title = input.title?.trim() || null;

  const { data, error } = await supabase
    .from("papers")
    .insert({
      user_id: userResult.data,
      title,
      file_size: fileSize,
      status: "uploaded" satisfies PaperStatus,
    })
    .select("*")
    .single();

  if (error || !data) {
    return mapPostgrestError(
      error ?? {},
      "Could not create the paper record.",
    );
  }

  return ok(data as PaperRow);
}

export async function uploadPaperPdfWithClient(
  supabase: SupabaseClient,
  paperId: string,
  file: File,
): Promise<ApiResult<PaperRow>> {
  const id = paperId.trim();
  if (!id) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  if (!file || file.size <= 0) {
    return fail("BAD_INPUT", "Please select a non-empty PDF file.");
  }

  if (file.size > MAX_PDF_BYTES) {
    return fail("TOO_LARGE", "PDF files must be 10 MB or smaller.");
  }

  if (!isPdfFile(file)) {
    return fail("BAD_INPUT", "Only PDF files (application/pdf) are accepted.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;
  const userId = userResult.data;

  const { data: existing, error: fetchError } = await supabase
    .from("papers")
    .select("id, file_size")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return mapPostgrestError(fetchError, "Could not load the target paper.");
  }

  if (!existing) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  const filePath = `${userId}/${id}.pdf`;

  const { error: uploadError } = await supabase.storage
    .from(PAPERS_BUCKET)
    .upload(filePath, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    const msg = uploadError.message.toLowerCase();
    if (msg.includes("payload") || msg.includes("size")) {
      return fail("TOO_LARGE", "PDF files must be 10 MB or smaller.");
    }
    return fail("BAD_INPUT", "Could not upload the PDF to storage.");
  }

  const { data: updated, error: updateError } = await supabase
    .from("papers")
    .update({
      file_path: filePath,
      file_size: existing.file_size ?? file.size,
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (updateError || !updated) {
    // Avoid leaving an orphaned object in storage if saving file_path failed.
    await supabase.storage.from(PAPERS_BUCKET).remove([filePath]);
    return mapPostgrestError(
      updateError ?? {},
      "Uploaded the PDF, but could not save its file path.",
    );
  }

  return ok(updated as PaperRow);
}

export async function listPapersWithClient(
  supabase: SupabaseClient,
): Promise<ApiResult<PaperListItem[]>> {
  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const { data, error } = await supabase
    .from("papers")
    .select(
      "id, user_id, title, authors, year, file_path, file_size, page_count, status, error, created_at, summaries(depth)",
    )
    .order("created_at", { ascending: false });

  if (error || !data) {
    return mapPostgrestError(error ?? {}, "Could not load your library.");
  }

  const items: PaperListItem[] = data.map((row) => {
    const { summaries, ...paper } = row as PaperRow & { summaries?: unknown };
    return {
      ...paper,
      authors: Array.isArray(paper.authors) ? paper.authors : [],
      depths: normalizeDepths(summaries),
    };
  });

  return ok(items);
}

export async function getPaperWithClient(
  supabase: SupabaseClient,
  id: string,
): Promise<ApiResult<PaperRow>> {
  const paperId = id.trim();
  if (!paperId) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const { data, error } = await supabase
    .from("papers")
    .select("*")
    .eq("id", paperId)
    .maybeSingle();

  if (error) {
    return mapPostgrestError(error, "Could not load the paper.");
  }

  if (!data) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  const paper = data as PaperRow;
  return ok({
    ...paper,
    authors: Array.isArray(paper.authors) ? paper.authors : [],
  });
}

export async function getSummariesWithClient(
  supabase: SupabaseClient,
  paperId: string,
): Promise<ApiResult<SummaryRow[]>> {
  const id = paperId.trim();
  if (!id) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const { data, error } = await supabase
    .from("summaries")
    .select("*")
    .eq("paper_id", id)
    .order("created_at", { ascending: true });

  if (error || !data) {
    return mapPostgrestError(error ?? {}, "Could not load summaries.");
  }

  return ok(data as SummaryRow[]);
}

export async function getSignedPdfUrlWithClient(
  supabase: SupabaseClient,
  paperId: string,
): Promise<ApiResult<string>> {
  const id = paperId.trim();
  if (!id) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const { data: paper, error: paperError } = await supabase
    .from("papers")
    .select("id, file_path")
    .eq("id", id)
    .maybeSingle();

  if (paperError) {
    return mapPostgrestError(paperError, "Could not locate the paper PDF.");
  }

  if (!paper) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  if (!paper.file_path) {
    return fail("NOT_FOUND", "No PDF has been uploaded for this paper yet.");
  }

  const { data, error } = await supabase.storage
    .from(PAPERS_BUCKET)
    .createSignedUrl(paper.file_path, 60);

  if (error || !data?.signedUrl) {
    return fail("NOT_FOUND", "Could not create a signed download link.");
  }

  return ok(data.signedUrl);
}

export async function deletePaperWithClient(
  supabase: SupabaseClient,
  id: string,
): Promise<ApiResult<{ id: string }>> {
  const paperId = id.trim();
  if (!paperId) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const { data: paper, error: fetchError } = await supabase
    .from("papers")
    .select("id, file_path")
    .eq("id", paperId)
    .maybeSingle();

  if (fetchError) {
    return mapPostgrestError(fetchError, "Could not locate the paper to delete.");
  }

  if (!paper) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  if (paper.file_path) {
    const { error: storageError } = await supabase.storage
      .from(PAPERS_BUCKET)
      .remove([paper.file_path]);

    if (storageError) {
      return fail(
        "BAD_INPUT",
        "Could not remove the PDF file from storage.",
      );
    }
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("papers")
    .delete()
    .eq("id", paperId)
    .eq("user_id", userResult.data)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    return mapPostgrestError(deleteError, "Could not delete the paper.");
  }

  if (!deleted) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  return ok({ id: paperId });
}

export async function updatePaperStatusWithClient(
  supabase: SupabaseClient,
  paperId: string,
  status: PaperStatus,
  patch: UpdatePaperStatusPatch = {},
): Promise<ApiResult<PaperRow>> {
  const id = paperId.trim();
  if (!id) {
    return fail("BAD_INPUT", "A paper ID is required.");
  }

  if (!VALID_STATUSES.has(status)) {
    return fail("BAD_INPUT", "Invalid paper status.");
  }

  const userResult = await requireUserId(supabase);
  if (!userResult.ok) return userResult;

  const updatePayload: Record<string, unknown> = { status };

  if (patch.error !== undefined) {
    updatePayload.error = patch.error;
  } else if (status !== "failed") {
    updatePayload.error = null;
  }

  if (patch.title !== undefined) {
    updatePayload.title = patch.title?.trim() || null;
  }
  if (patch.authors !== undefined) {
    updatePayload.authors = patch.authors;
  }
  if (patch.year !== undefined) {
    updatePayload.year = patch.year?.trim() || null;
  }
  if (patch.pageCount !== undefined) {
    updatePayload.page_count = patch.pageCount;
  }

  const { data, error } = await supabase
    .from("papers")
    .update(updatePayload)
    .eq("id", id)
    .eq("user_id", userResult.data)
    .select("*")
    .maybeSingle();

  if (error) {
    return mapPostgrestError(error, "Could not update the paper status.");
  }

  if (!data) {
    return fail("NOT_FOUND", "Paper not found.");
  }

  return ok(data as PaperRow);
}
