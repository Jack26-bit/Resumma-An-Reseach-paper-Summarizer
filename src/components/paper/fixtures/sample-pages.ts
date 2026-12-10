/**
 * DEVELOPMENT FIXTURE PAGE TEXTS — NOT A REAL PAPER.
 * Companion extracted-page text for `SAMPLE_SUMMARY` used to preview the
 * Source Drawer and hand-drawn SVG highlighter before live data wiring.
 */
export const SAMPLE_PAGE_TEXTS: Record<number, string> = {
  1: `FIXTURE — not a real paper

1. Introduction
Scholarly monographs with dense apparatus rely on marginalia placed close to the claim they substantiate. Traditional column layouts either relegate references to endnotes or allow margin boxes to drift across page breaks. Our constraint solver aligns each marginal note to its anchor line and resolves vertical collisions in a single top-down pass. By deferring measurement until web font metrics stabilize, every quotation remains visually paired with its prose assertion.`,
  2: `2. Problem Statement
In long-form technical monographs, authors routinely support a single empirical paragraph with three or four separate textual citations. When consecutive claims appear within three lines, naive top-aligned margin boxes collide and obscure adjacent commentary. Existing CSS float models lack awareness of neighbouring note heights and cannot guarantee minimum vertical gutters without manual author intervention.`,
  4: `3. Layout Algorithm
The placer treats the reading column and outer margin as coupled vertical tracks sharing a common coordinate origin. After typeface metrics settle, each note is placed at its anchor y-coordinate with a minimum 16 px vertical gutter. Subsequent notes take the maximum of their natural anchor baseline and the preceding note's bottom edge plus the gutter constant.`,
  5: `4. Accessibility and Keyboard Focus
Programmatic association ensures that assistive technologies announce marginal citations alongside the claims they support. Note that this fixture page intentionally omits the exact verbatim sentence used on page 5 so the drawer's unfound-quote fallback state can also be inspected during development.`,
  6: `5. Evaluation Corpus
We benchmarked the placer on 48 single-column chapters comprising 312 marginal annotations of varying length. Each chapter contained between four and eleven citations drawn from synthetic monograph drafts. Sampled margin notes span 9 to 42 words inside a fixed 300 px outer column.`,
  8: `6. Quantitative Results
Across all experimental runs, the top-down collision resolver eliminated note overlap while preserving visual proximity between reference numerals and margin blocks. Zero overlaps remained across the 48 chapters, and median displacement from the anchor baseline was 4 px. Worst-case displacement occurred in paragraphs containing dense clusters of four or more citations.`,
  9: `7. Responsive Breakpoints
Below 1200 px viewport width, three-column scholarly grids squeeze the outer margin below legible widths. On tablet and phone layouts, tapping an inline superscript numeral opens an on-demand bottom sheet displaying the exact same sidenote card.`,
  10: `8. Limitations
Single-pass downward relaxation is simple and predictable, yet it does not redistribute slack upward into open margin space above a cluster. Paragraphs exceeding five citations within six lines push trailing sidenotes past the following section boundary.`,
  11: `9. Future Work
A bidirectional relaxation pass could balance displacement both above and below dense citation clusters. In addition, grouping consecutive citations on the same line into a shared numbered block may reduce margin height further without sacrificing provenance clarity.`,
};
