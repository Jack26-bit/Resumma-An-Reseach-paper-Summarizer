import fs from "node:fs/promises";
import path from "node:path";
import { generateJson, getGeminiModel } from "@/lib/ai/gemini";
import {
  getSummaryPrompt,
  PROMPT_VERSION,
  SUMMARY_SYSTEM_INSTRUCTION,
} from "@/lib/ai/prompts";
import {
  RAW_PAPER_SUMMARY_JSON_SCHEMA,
  RawPaperSummarySchema,
} from "@/lib/ai/schema";
import { extractPdfPages, verifySummary } from "@/lib/ai/verify";
import type { Depth, PaperSummary } from "@/lib/types";

const DEPTHS: Depth[] = ["skim", "understand", "reproduce"];

type PaperInput = {
  slug: string;
  field: string;
  filePath: string;
};

const SCRATCH_DIR =
  "C:\\Users\\ASUS\\.gemini\\antigravity\\brain\\ed66955f-7fff-4a75-8302-89169ac76e08\\scratch";

const PAPERS: PaperInput[] = [
  {
    slug: "nlp-1706.03762",
    field: "NLP",
    filePath: path.join(SCRATCH_DIR, "1706.03762.pdf"),
  },
  {
    slug: "cv-1512.03385",
    field: "Computer Vision",
    filePath: path.join(SCRATCH_DIR, "1512.03385.pdf"),
  },
  {
    slug: "noncs-plos-0195027",
    field: "Non-CS (PLOS ONE)",
    filePath: path.join(SCRATCH_DIR, "plos-pone-0195027.pdf"),
  },
];

function summarizeMetrics(summary: PaperSummary) {
  const allPoints = [
    summary.tldr,
    ...summary.sections.flatMap((s) => s.points),
  ];
  const paperPoints = allPoints.filter((p) => p.provenance === "paper");
  const verifiedPoints = paperPoints.filter((p) => p.evidence?.verified);
  const unverified = paperPoints
    .filter((p) => !p.evidence?.verified)
    .map((p) => ({
      id: p.id,
      page: p.evidence?.page ?? null,
      quote: p.evidence?.quote ?? "",
    }));
  const aiPoints = allPoints.filter((p) => p.provenance === "ai");

  return {
    paperPoints: paperPoints.length,
    verified: verifiedPoints.length,
    unverifiedCount: summary.unverifiedCount,
    aiPoints: aiPoints.length,
    keyTerms: summary.keyTerms.length,
    notReported: summary.notReported,
    unverified,
  };
}

async function generateWithRetry(
  pdfBytes: Uint8Array,
  depth: Depth
): Promise<unknown> {
  const prompt = getSummaryPrompt(depth);
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await generateJson({
        pdfBytes,
        prompt,
        schema: RAW_PAPER_SUMMARY_JSON_SCHEMA,
        systemInstruction: SUMMARY_SYSTEM_INSTRUCTION,
      });
    } catch (err) {
      if (attempt < 4) {
        const delayMs = 8000 * (attempt + 1);
        console.error(`Attempt ${attempt + 1} failed, retrying in ${delayMs / 1000}s...`);
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unreachable");
}

async function main() {
  const tag = process.argv[2] || PROMPT_VERSION;
  const outDir = path.join(SCRATCH_DIR, `eval-${tag}`);
  await fs.mkdir(outDir, { recursive: true });

  console.log(`Evaluating ${PROMPT_VERSION} (${getGeminiModel()}) -> ${outDir}`);

  for (const paper of PAPERS) {
    const pdfBytes = new Uint8Array(await fs.readFile(paper.filePath));
    const { pages, totalPages } = await extractPdfPages(pdfBytes);

    for (const depth of DEPTHS) {
      const outFile = path.join(outDir, `${paper.slug}.${depth}.json`);
      let summary: PaperSummary;

      try {
        const existing = JSON.parse(await fs.readFile(outFile, "utf8")) as {
          summary: PaperSummary;
        };
        summary = existing.summary;
      } catch {
        const rawJson = await generateWithRetry(pdfBytes, depth);
        const parsed = RawPaperSummarySchema.parse(rawJson);
        const verified = verifySummary(parsed, pages);
        summary = verified.summary;

        await fs.writeFile(
          outFile,
          JSON.stringify(
            {
              model: getGeminiModel(),
              promptVersion: PROMPT_VERSION,
              field: paper.field,
              depth,
              totalPages,
              warning: verified.warning,
              summary,
            },
            null,
            2
          )
        );
      }

      const metrics = summarizeMetrics(summary);
      console.log(
        JSON.stringify({
          paper: paper.slug,
          field: paper.field,
          depth,
          totalPages,
          title: summary.title,
          ...metrics,
        })
      );
    }
  }
}

main().catch((err) => {
  console.error("Evaluation failed:", err);
  process.exit(1);
});
