import "server-only";

import { z } from "zod";

export const DepthSchema = z.enum(["skim", "understand", "reproduce"]);

export const SectionKeySchema = z.enum([
  "problem",
  "method",
  "data",
  "results",
  "limitations",
  "future_work",
]);

export const RawEvidenceSchema = z.object({
  quote: z.string().min(1),
  page: z.number().int().positive().nullable(),
});

export const RawPaperPointSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  provenance: z.literal("paper"),
  evidence: RawEvidenceSchema,
});

export const RawAiPointSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  provenance: z.literal("ai"),
  evidence: z.null(),
});

export const RawSummaryPointSchema = z.discriminatedUnion("provenance", [
  RawPaperPointSchema,
  RawAiPointSchema,
]);

export const RawSummarySectionSchema = z.object({
  key: SectionKeySchema,
  points: z.array(RawSummaryPointSchema),
});

export const KeyTermSchema = z.object({
  term: z.string().min(1),
  meaning: z.string().min(1),
});

export const RawPaperSummarySchema = z.object({
  title: z.string().nullable(),
  authors: z.array(z.string()),
  year: z.string().nullable(),
  tldr: RawSummaryPointSchema,
  sections: z.array(RawSummarySectionSchema),
  keyTerms: z.array(KeyTermSchema),
  notReported: z.array(z.string()),
});

export type RawEvidence = z.infer<typeof RawEvidenceSchema>;
export type RawSummaryPoint = z.infer<typeof RawSummaryPointSchema>;
export type RawSummarySection = z.infer<typeof RawSummarySectionSchema>;
export type RawPaperSummary = z.infer<typeof RawPaperSummarySchema>;

export const RawAskResponseSchema = z.object({
  notInPaper: z.boolean(),
  answer: z.array(RawSummaryPointSchema),
});

export type RawAskResponse = z.infer<typeof RawAskResponseSchema>;

const RAW_EVIDENCE_JSON_SCHEMA = {
  type: "object",
  properties: {
    quote: {
      type: "string",
      description: "Verbatim quote of at most 25 words copied from the paper.",
    },
    page: {
      type: ["integer", "null"],
      description: "1-based PDF page number where the quote appears, or null if unknown.",
    },
  },
  required: ["quote", "page"],
  additionalProperties: false,
} as const;

const RAW_SUMMARY_POINT_JSON_SCHEMA = {
  anyOf: [
    {
      type: "object",
      properties: {
        id: { type: "string" },
        text: { type: "string" },
        provenance: { type: "string", enum: ["paper"] },
        evidence: RAW_EVIDENCE_JSON_SCHEMA,
      },
      required: ["id", "text", "provenance", "evidence"],
      additionalProperties: false,
    },
    {
      type: "object",
      properties: {
        id: { type: "string" },
        text: { type: "string" },
        provenance: { type: "string", enum: ["ai"] },
        evidence: { type: "null" },
      },
      required: ["id", "text", "provenance", "evidence"],
      additionalProperties: false,
    },
  ],
} as const;

/** JSON Schema passed to Gemini's `responseJsonSchema` for structured paper summaries. */
export const RAW_PAPER_SUMMARY_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    title: { type: ["string", "null"] },
    authors: { type: "array", items: { type: "string" } },
    year: { type: ["string", "null"] },
    tldr: RAW_SUMMARY_POINT_JSON_SCHEMA,
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          key: {
            type: "string",
            enum: [
              "problem",
              "method",
              "data",
              "results",
              "limitations",
              "future_work",
            ],
          },
          points: {
            type: "array",
            items: RAW_SUMMARY_POINT_JSON_SCHEMA,
          },
        },
        required: ["key", "points"],
        additionalProperties: false,
      },
    },
    keyTerms: {
      type: "array",
      items: {
        type: "object",
        properties: {
          term: { type: "string" },
          meaning: { type: "string" },
        },
        required: ["term", "meaning"],
        additionalProperties: false,
      },
    },
    notReported: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: [
    "title",
    "authors",
    "year",
    "tldr",
    "sections",
    "keyTerms",
    "notReported",
  ],
  additionalProperties: false,
};

/** JSON Schema passed to Gemini's `responseJsonSchema` for paper-grounded Q&A. */
export const RAW_ASK_RESPONSE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    notInPaper: {
      type: "boolean",
      description:
        "True if the attached paper does not contain information to answer the question.",
    },
    answer: {
      type: "array",
      items: RAW_SUMMARY_POINT_JSON_SCHEMA,
    },
  },
  required: ["notInPaper", "answer"],
  additionalProperties: false,
};
