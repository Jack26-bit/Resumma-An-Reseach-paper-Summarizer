import { z } from "zod";
import {
  GeminiClientError,
  generateJson,
  toGeminiApiError,
} from "@/lib/ai/gemini";
import { apiFail, apiOk } from "@/lib/ai/http";
import { ASK_SYSTEM_INSTRUCTION, getAskPrompt } from "@/lib/ai/prompts";
import {
  RAW_ASK_RESPONSE_JSON_SCHEMA,
  RawAskResponseSchema,
  type RawAskResponse,
} from "@/lib/ai/schema";
import { extractPdfPages, normalize, verifyPoints } from "@/lib/ai/verify";
import { getPaperWithClient } from "@/lib/data/core";
import { MAX_PDF_BYTES, PAPERS_BUCKET } from "@/lib/data/types";
import { createClient } from "@/lib/supabase/server";
import type { SummaryPoint } from "@/lib/types";

export const maxDuration = 60;

const AskBodySchema = z.object({
  paperId: z.string().uuid("paperId must be a valid UUID."),
  question: z
    .string()
    .trim()
    .min(1, "Please enter a question.")
    .max(500, "Questions must be 500 characters or fewer."),
});

type AskData = {
  answer: SummaryPoint[];
  notInPaper: boolean;
};

async function generateAndParseAsk(
  pdfBytes: Uint8Array,
  question: string
): Promise<RawAskResponse> {
  const prompt = getAskPrompt(question);

  for (let attempt = 0; attempt < 2; attempt++) {
    let rawJson: unknown;
    try {
      rawJson = await generateJson({
        pdfBytes,
        prompt,
        schema: RAW_ASK_RESPONSE_JSON_SCHEMA,
        systemInstruction: ASK_SYSTEM_INSTRUCTION,
      });
    } catch (err) {
      if (
        attempt === 0 &&
        err instanceof GeminiClientError &&
        err.apiError.code === "AI_FAILED" &&
        err.apiError.message === "The AI returned invalid JSON."
      ) {
        continue;
      }
      throw err;
    }

    const parsed = RawAskResponseSchema.safeParse(rawJson);
    if (parsed.success) {
      return parsed.data;
    }

    if (attempt === 1) {
      throw new GeminiClientError({
        code: "AI_FAILED",
        message: "The AI returned an answer that did not match the expected format.",
      });
    }
  }

  throw new GeminiClientError({
    code: "AI_FAILED",
    message: "Question answering failed.",
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiFail<AskData>({
      code: "BAD_INPUT",
      message: "Request body must be valid JSON.",
    });
  }

  const input = AskBodySchema.safeParse(body);
  if (!input.success) {
    return apiFail<AskData>({
      code: "BAD_INPUT",
      message: input.error.issues[0]?.message ?? "Invalid paperId or question.",
    });
  }

  const { paperId, question } = input.data;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return apiFail<AskData>({
      code: "UNAUTHORIZED",
      message: "Please sign in to ask questions about your papers.",
    });
  }

  const paperResult = await getPaperWithClient(supabase, paperId);
  if (!paperResult.ok) {
    return apiFail<AskData>(paperResult.error);
  }
  const paper = paperResult.data;

  if (!paper.file_path) {
    return apiFail<AskData>({
      code: "NOT_FOUND",
      message: "No PDF file has been uploaded for this paper.",
    });
  }

  if (paper.file_size !== null && paper.file_size > MAX_PDF_BYTES) {
    return apiFail<AskData>({
      code: "TOO_LARGE",
      message: "PDF files must be 10 MB or smaller.",
    });
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from(PAPERS_BUCKET)
    .download(paper.file_path);

  if (downloadError || !blob) {
    return apiFail<AskData>({
      code: "NOT_FOUND",
      message: "Could not download the PDF from storage.",
    });
  }

  const pdfBytes = new Uint8Array(await blob.arrayBuffer());
  if (pdfBytes.byteLength > MAX_PDF_BYTES) {
    return apiFail<AskData>({
      code: "TOO_LARGE",
      message: "PDF files must be 10 MB or smaller.",
    });
  }

  try {
    const raw = await generateAndParseAsk(pdfBytes, question);

    let answerPayload: AskData;
    if (raw.notInPaper) {
      answerPayload = { notInPaper: true, answer: [] };
    } else {
      const { pages } = await extractPdfPages(pdfBytes);
      const normalizedPages = pages.map(normalize);
      const { points } = verifyPoints(raw.answer, normalizedPages);
      answerPayload = {
        notInPaper: points.length === 0,
        answer: points,
      };
    }

    const { error: insertError } = await supabase.from("questions").insert({
      paper_id: paperId,
      user_id: user.id,
      question,
      answer: answerPayload,
    });

    if (insertError) {
      return apiFail<AskData>({
        code: "AI_FAILED",
        message: "Generated the answer, but could not save it to the database.",
      });
    }

    return apiOk(answerPayload);
  } catch (err) {
    return apiFail<AskData>(toGeminiApiError(err));
  }
}
