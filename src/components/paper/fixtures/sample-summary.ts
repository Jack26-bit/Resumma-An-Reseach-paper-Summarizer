import type { PaperSummary } from "@/lib/types";

/**
 * DEVELOPMENT FIXTURE ONLY — NOT A REAL PAPER.
 * Used to develop and preview the reading view, marginalia layout, and styleguide
 * without calling Gemini or relying on live Supabase records.
 */
export const SAMPLE_SUMMARY: PaperSummary = {
  title: "FIXTURE — not a real paper",
  authors: ["E. Vance (Fixture Author)", "M. Lindqvist (Fixture Author)"],
  year: "2025",
  tldr: {
    id: "tldr",
    text: "This fixture models a deterministic constraint solver that positions marginal sidenotes beside their anchor claims while preventing vertical collisions across 48\u00A0annotated pages.",
    provenance: "paper",
    evidence: {
      quote:
        "Our constraint solver aligns each marginal note to its anchor line and resolves vertical collisions in a single top-down pass.",
      page: 1,
      verified: true,
    },
  },
  sections: [
    {
      key: "problem",
      points: [
        {
          id: "problem-1",
          text: "Dense technical monographs frequently place multiple evidence citations within three consecutive lines, causing naive margin boxes to overlap.",
          provenance: "paper",
          evidence: {
            quote:
              "When consecutive claims appear within three lines, naive top-aligned margin boxes collide and obscure adjacent commentary.",
            page: 2,
            verified: true,
          },
        },
        {
          id: "problem-2",
          text: "In plain terms, if two footnotes belong to the same paragraph, pushing one too far down breaks the visual link between claim and proof.",
          provenance: "ai",
          evidence: null,
        },
      ],
    },
    {
      key: "method",
      points: [
        {
          id: "method-1",
          text: "The layout engine measures anchor coordinates after font loading and enforces a minimum vertical gap of 16\u00A0px between neighbouring sidenotes.",
          provenance: "paper",
          evidence: {
            quote:
              "After typeface metrics settle, each note is placed at its anchor y-coordinate with a minimum 16 px vertical gutter.",
            page: 4,
            verified: true,
          },
        },
        {
          id: "method-2",
          text: "Because measuring happens once fonts finish loading, later reflows from slow web fonts do not leave sidenotes stranded beside the wrong sentence.",
          provenance: "ai",
          evidence: null,
        },
        {
          id: "method-3",
          text: "Each reference numeral maintains a programmatic association with its margin block via aria-describedby so screen-reader users hear the citation context.",
          provenance: "paper",
          evidence: {
            quote:
              "Every superscript numeral binds to its corresponding margin block using aria-describedby for assistive reading.",
            page: 5,
            verified: false,
          },
        },
      ],
    },
    {
      key: "data",
      points: [
        {
          id: "data-1",
          text: "Evaluation was performed on a synthetic corpus of 48\u00A0single-column humanities and computer science chapters containing 312\u00A0marginal annotations.",
          provenance: "paper",
          evidence: {
            quote:
              "We benchmarked the placer on 48 single-column chapters comprising 312 marginal annotations of varying length.",
            page: 6,
            verified: true,
          },
        },
        {
          id: "data-2",
          text: "Annotation lengths in the test set ranged from 9\u00A0words to 42\u00A0words to stress-test multi-line wrapping in a 300\u00A0px column.",
          provenance: "paper",
          evidence: {
            quote:
              "Sampled margin notes span 9 to 42 words inside a fixed 300 px outer column.",
            page: 6,
            verified: true,
          },
        },
      ],
    },
    {
      key: "results",
      points: [
        {
          id: "results-1",
          text: "Zero overlapping sidenotes occurred across all 48\u00A0test chapters, with a median vertical displacement of 4\u00A0px from the ideal anchor baseline.",
          provenance: "paper",
          evidence: {
            quote:
              "Zero overlaps remained across the 48 chapters, and median displacement from the anchor baseline was 4 px.",
            page: 8,
            verified: true,
          },
        },
        {
          id: "results-2",
          text: "A 4\u00A0px median shift is smaller than a single line height, meaning readers can still scan straight across from numeral to note.",
          provenance: "ai",
          evidence: null,
        },
        {
          id: "results-3",
          text: "On viewport widths narrower than 1200\u00A0px, delegating notes to an on-demand bottom sheet reduced horizontal scroll errors to 0%.",
          provenance: "paper",
          evidence: {
            quote:
              "Below 1200 px, routing marginal notes into a triggered sheet eliminated horizontal overflow completely.",
            page: 9,
            verified: false,
          },
        },
      ],
    },
    {
      key: "limitations",
      points: [
        {
          id: "limitations-1",
          text: "Extremely dense passages with more than five citations in one short paragraph can push the final sidenote below the next section heading.",
          provenance: "paper",
          evidence: {
            quote:
              "Paragraphs exceeding five citations within six lines push trailing sidenotes past the following section boundary.",
            page: 10,
            verified: true,
          },
        },
        {
          id: "limitations-2",
          text: "In other words, the one-pass placer never nudges earlier notes upward to make room for a crowded cluster later in the paragraph.",
          provenance: "ai",
          evidence: null,
        },
      ],
    },
    {
      key: "future_work",
      points: [
        {
          id: "future-1",
          text: "Future revisions will investigate bidirectional upward-and-downward relaxation so crowded clusters stay centered around their average anchor.",
          provenance: "paper",
          evidence: {
            quote:
              "A bidirectional relaxation pass could balance displacement both above and below dense citation clusters.",
            page: 11,
            verified: true,
          },
        },
      ],
    },
  ],
  keyTerms: [
    {
      term: "Anchor baseline",
      meaning:
        "The vertical offset of the inline reference numeral against which its corresponding sidenote attempts to align.",
    },
    {
      term: "Vertical gutter",
      meaning:
        "The minimum clear space preserved between the bottom edge of one sidenote and the top edge of the note below it.",
    },
    {
      term: "Collision displacement",
      meaning:
        "The distance in pixels a sidenote must be pushed downward to clear an earlier note anchored nearby.",
    },
  ],
  notReported: [
    "Typesetting software licence",
    "Runtime memory overhead on low-power devices",
    "Reader eye-tracking validation",
  ],
  unverifiedCount: 2,
};
