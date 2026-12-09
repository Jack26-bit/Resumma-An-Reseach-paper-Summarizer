import { z } from "zod";
import { apiFail, apiOk } from "@/lib/ai/http";
import { extractPdfPages } from "@/lib/ai/verify";
import { getPaperWithClient } from "@/lib/data/core";
import { MAX_PDF_BYTES, PAPERS_BUCKET } from "@/lib/data/types";
import { createClient } from "@/lib/supabase/server";

const PageTextQuerySchema = z.object({
  paperId: z.string().uuid("paperId must be a valid UUID."),
  page: z.coerce
    .number()
    .int("page must be an integer.")
    .min(1, "page must be 1 or greater."),
});

type PageTextData = {
  page: number;
  text: string;
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = PageTextQuerySchema.safeParse({
    paperId: searchParams.get("paperId"),
    page: searchParams.get("page"),
  });

  if (!query.success) {
    return apiFail<PageTextData>({
      code: "BAD_INPUT",
      message: query.error.issues[0]?.message ?? "Invalid paperId or page.",
    });
  }

  const { paperId, page } = query.data;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return apiFail<PageTextData>({
      code: "UNAUTHORIZED",
      message: "Please sign in to read paper pages.",
    });
  }

  const paperResult = await getPaperWithClient(supabase, paperId);
  if (!paperResult.ok) {
    return apiFail<PageTextData>(paperResult.error);
  }
  const paper = paperResult.data;

  if (!paper.file_path) {
    return apiFail<PageTextData>({
      code: "NOT_FOUND",
      message: "No PDF file has been uploaded for this paper.",
    });
  }

  if (paper.file_size !== null && paper.file_size > MAX_PDF_BYTES) {
    return apiFail<PageTextData>({
      code: "TOO_LARGE",
      message: "PDF files must be 10 MB or smaller.",
    });
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from(PAPERS_BUCKET)
    .download(paper.file_path);

  if (downloadError || !blob) {
    return apiFail<PageTextData>({
      code: "NOT_FOUND",
      message: "Could not download the PDF from storage.",
    });
  }

  const pdfBytes = new Uint8Array(await blob.arrayBuffer());
  if (pdfBytes.byteLength > MAX_PDF_BYTES) {
    return apiFail<PageTextData>({
      code: "TOO_LARGE",
      message: "PDF files must be 10 MB or smaller.",
    });
  }

  // Keep extracted pages scoped to this request only (no cross-request cache).
  const { pages, hasText } = await extractPdfPages(pdfBytes);
  if (!hasText) {
    return apiFail<PageTextData>({
      code: "NO_TEXT",
      message:
        "This PDF has no extractable text layer (it may be scanned).",
    });
  }

  if (page > pages.length) {
    return apiFail<PageTextData>({
      code: "BAD_INPUT",
      message: `Page ${page} is out of range. This paper has ${pages.length} pages.`,
    });
  }

  return apiOk<PageTextData>({
    page,
    text: pages[page - 1],
  });
}
