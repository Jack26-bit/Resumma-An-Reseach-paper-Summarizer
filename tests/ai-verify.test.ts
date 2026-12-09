import { describe, expect, it } from "vitest";
import { normalize, verifySummary } from "@/lib/ai/verify";
import type { RawPaperSummary } from "@/lib/ai/schema";

describe("normalize", () => {
  it("lowercases and collapses whitespace", () => {
    expect(normalize("  Hello   WORLD\n\tTest  ")).toBe("hello world test");
  });

  it("unifies curly quotes and dashes", () => {
    expect(normalize("\u201CHello\u201D \u2018world\u2019 \u2014 state\u2013of\u2010art")).toBe(
      '"hello" \'world\' - state-of-art'
    );
  });

  it("removes soft hyphens and joins line-end hyphenated words", () => {
    expect(normalize("architec\u00ADture and trans-\nformer mod-\r\n els")).toBe(
      "architecture and transformer models"
    );
  });

  it("expands common typographic ligatures", () => {
    expect(normalize("ef\uFB01cient \uFB02ow")).toBe("efficient flow");
  });
});

describe("verifySummary", () => {
  const baseRaw: RawPaperSummary = {
    title: "Test Paper",
    authors: ["Ada Lovelace"],
    year: "2025",
    tldr: {
      id: "tldr",
      text: "The model achieves 94.2% accuracy.",
      provenance: "paper",
      evidence: {
        quote: "the model achieves 94.2% accuracy",
        page: 1,
      },
    },
    sections: [
      {
        key: "method",
        points: [
          {
            id: "method-1",
            text: "Uses a transformer encoder.",
            provenance: "paper",
            evidence: {
              quote: "we use a transformer encoder",
              page: 1, // wrong page on purpose; actual quote is on page 2
            },
          },
          {
            id: "method-2",
            text: "In plain terms, an encoder converts text into vectors.",
            provenance: "ai",
            evidence: null,
          },
          {
            id: "method-3",
            text: "Claims something not in the text.",
            provenance: "paper",
            evidence: {
              quote: "this quote does not exist anywhere",
              page: 2,
            },
          },
        ],
      },
    ],
    keyTerms: [{ term: "Encoder", meaning: "A neural network module." }],
    notReported: ["Training time"],
  };

  it("verifies exact page matches, fixes mismatched pages, and counts unverified quotes", () => {
    const pages = [
      "Introduction: The model achieves 94.2% ac-\ncuracy on the benchmark.",
      "Method: \u201CWe use a trans-\nformer encoder\u201D for all experiments.",
    ];

    const { summary, warning } = verifySummary(baseRaw, pages);

    expect(warning).toBeNull();
    expect(summary.tldr.evidence).toEqual({
      quote: "the model achieves 94.2% accuracy",
      page: 1,
      verified: true,
    });

    const methodPoints = summary.sections[0].points;
    expect(methodPoints[0].evidence).toEqual({
      quote: "we use a transformer encoder",
      page: 2,
      verified: true,
    });
    expect(methodPoints[1].evidence).toBeNull();
    expect(methodPoints[2].evidence).toEqual({
      quote: "this quote does not exist anywhere",
      page: 2,
      verified: false,
    });
    expect(summary.unverifiedCount).toBe(1);
  });

  it("returns NO_TEXT warning when the PDF has no extractable text layer", () => {
    const { summary, warning } = verifySummary(baseRaw, ["   ", "\n\t"]);

    expect(warning).not.toBeNull();
    expect(warning?.code).toBe("NO_TEXT");
    expect(summary.tldr.evidence?.verified).toBe(false);
    expect(summary.unverifiedCount).toBe(3);
  });
});
