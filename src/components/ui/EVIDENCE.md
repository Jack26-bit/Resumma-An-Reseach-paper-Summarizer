# Evidence & Progress Components (`src/components/ui`)

Built by Teammate 1 for Teammate 4 (`src/app/new`, `src/app/paper`, `src/components/paper`).

## Provenance
- `ProvenanceMark` (`variant="paper" | "ai"`): Renders `■ FROM THE PAPER` (solid verdigris square, small caps) or `□ AI EXPLANATION` (hollow oxblood square, italic small caps).
- `ProvenanceLegend`: One-line legend explaining both marks; place at the top of any summary or Q&A view that mixes `"paper"` and `"ai"` points.
- `AiText`: Wraps `"ai"` prose with a dotted oxblood underline (`as="span" | "p" | "div"`).

## Citations & Marginalia
- `RefNumeral` (`index`, `page`, `active`, `onClick`, `onMouseEnter`, `onMouseLeave`): Mono superscript button (`aria-label="Evidence 3, page 4"`) with brass hover/focus/active state.
- `Sidenote` (`index?`, `section`, `quote`, `page`, `verified`, `active?`, `onSeeInPaper?`, `seeInPaperHref?`): Displays section name in small caps, `p. N` in mono, Source Serif italic quote in curly quotes, `"See in paper →"` link/button, and an `"Unverified quote"` `Note` when `verified` is `false`.

## Real Progress
- `ProgressLine` (`stages: string[]`, `current: number`): Displays real pipeline stages in small caps separated by `→`, a brass hairline beneath animated with `transform: scaleX` (`240ms`), and an `aria-live="polite"` status announcement.
