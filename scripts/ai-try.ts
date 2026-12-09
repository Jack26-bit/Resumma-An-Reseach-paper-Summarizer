import fs from "node:fs/promises";
import path from "node:path";
import { generateJson, getGeminiModel } from "@/lib/ai/gemini";
import { getSummaryPrompt, PROMPT_VERSION, SUMMARY_SYSTEM_INSTRUCTION } from "@/lib/ai/prompts";
import {
  DepthSchema,
  RAW_PAPER_SUMMARY_JSON_SCHEMA,
  RawPaperSummarySchema,
} from "@/lib/ai/schema";
import { extractPdfPages, verifySummary } from "@/lib/ai/verify";

async function main() {
  const [, , pdfArg, depthArg = "skim"] = process.argv;

  if (!pdfArg) {
    console.error("Usage: npm run ai:try -- <path/to/paper.pdf> [skim|understand|reproduce]");
    process.exit(1);
  }

  const depthResult = DepthSchema.safeParse(depthArg);
  if (!depthResult.success) {
    console.error(`Invalid depth "${depthArg}". Expected skim, understand, or reproduce.`);
    process.exit(1);
  }

  const pdfPath = path.resolve(process.cwd(), pdfArg);
  const pdfBytes = new Uint8Array(await fs.readFile(pdfPath));

  const rawJson = await generateJson({
    pdfBytes,
    prompt: getSummaryPrompt(depthResult.data),
    schema: RAW_PAPER_SUMMARY_JSON_SCHEMA,
    systemInstruction: SUMMARY_SYSTEM_INSTRUCTION,
  });

  const parsed = RawPaperSummarySchema.parse(rawJson);
  const { pages, totalPages } = await extractPdfPages(pdfBytes);
  const { summary, warning } = verifySummary(parsed, pages);

  console.log(
    JSON.stringify(
      {
        model: getGeminiModel(),
        promptVersion: PROMPT_VERSION,
        depth: depthResult.data,
        totalPages,
        warning,
        summary,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("ai:try failed:", err);
  process.exit(1);
});
