# Folio — 5-Minute Presentation & Demo Script

**Total runtime:** 5:00  
**Team:** Team Pineapple (REVA University)  
**Pre-demo setup:** Open two browser tabs before starting — Tab 1 on the live Vercel landing page `/` (fresh session so the opening animation plays once, or cleared `sessionStorage`), Tab 2 signed into a prepared reader account on `/library` with a pre-uploaded open-access PDF ready in `Downloads` (e.g. PLOS ONE `10.1371/journal.pone.0195027` or arXiv `1706.03762`) as a fallback if free-tier Gemini rate-limits during live generation.

---

## 0:00 – 0:55 · Opening & Editorial Landing Page
**Speaker:** Prathviraj Godbole (Teammate 5 — Landing, opening animation, deployment & docs)

- **On screen:** Load `/` in the live Vercel deployment. Let the 2.7 s *"the press sets the title page"* opening animation play once into the hero spread.
- **Talking points:**
  - Introduce **Folio**: a research paper summarizer where every claim is footnoted to the paper itself.
  - Point out the **Evidence Trail** below the hero headline: real verified page 1 excerpts from an open-access PLOS ONE run (`specimen.json`), highlighted and linked by 1 px brass threads to the answer numerals.
  - Scroll briskly past **§ 01 Capabilities**, **§ 02 How it works** (`summary.json` specimen), **§ 03 Anatomy of a summary point** (callout diagram), **§ 04 Reading depths** (`Skim`, `Understand`, `Reproduce`), and **§ 05 Trust** (free-tier notice, zero hidden unverified claims).

---

## 0:55 – 1:45 · Design System & Editorial Primitives
**Speaker:** Mohammad Fiziyan Dhada (Teammate 1 — Team leader; Foundation & design system)

- **On screen:** Toggle between **Vellum** (light) and **Reading Room** (dark) in the header, then open `/styleguide`.
- **Talking points:**
  - Explain the guiding metaphor: *"a private rare-books reading room run by a very precise machine"* — built with CSS custom properties checked for WCAG AA contrast in both themes.
  - Point out the four self-hosted typefaces (`Libre Caslon Display`, `Source Serif 4`, `IBM Plex Sans`, `IBM Plex Mono`).
  - Highlight the two provenance marks that are never mixed: `■ FROM THE PAPER` (verdigris square, small caps) vs `□ AI EXPLANATION` (hollow oxblood square, dotted underline), plus `RefNumeral` and `Sidenote`.

---

## 1:45 – 2:35 · Auth, Row-Level Security & Library
**Speaker:** Neeraj Kiran Janakula (Teammate 2 — Supabase: auth, data & library)

- **On screen:** Show `/login` (Reader's Card) briefly or the signed-in `AccountMenu` in the header, then navigate to `/library`.
- **Talking points:**
  - Explain per-user privacy: Supabase Auth, Postgres row-level security across `papers`, `summaries`, and `questions`, and a private `papers` storage bucket (`{user_id}/{paper_id}.pdf`).
  - Show `/library` in **Catalogue card** view (call numbers, authors, status rule) and toggle to the **dense list table** view.
  - Note how browser-direct PDF upload avoids Vercel's 4.5 MB request body limit while enforcing the 10 MB PDF cap.

---

## 2:35 – 3:35 · Upload Flow, Reading View & Source Drawer
**Speaker:** Nithish Kumar (Teammate 4 — Upload flow & reading view)

- **On screen:** Click **New summary** (`/new`), drop an open-access PDF, select **Understand** depth, and submit (show the `ProgressLine` stages). Transition to `/paper/[id]`.
- **Talking points:**
  - Walk through `/paper/[id]`: sticky **Section rail** on the left, structured claims in the reading column, and **marginal sidenotes** on the right with brass hairline hover pairing.
  - Click `"See in paper →"` on a claim to slide open the **Source Drawer** — show the typeset page text, the hand-drawn SVG highlighter stroke over the verbatim quote, and the 60-second signed `"Open the original PDF"` link.
  - Switch to the **Ask** tab, submit one question grounded in the paper (and mention `notInPaper` handling), and point out **Copy as Markdown** / print stylesheet.

---

## 3:35 – 4:35 · Gemini Engine, Quote Verification & Evaluation
**Speaker:** Mithun T (Teammate 3 — Gemini summarizer engine)

- **On screen:** Stay on `/paper/[id]` (showing a verified claim + an unverified warning or `Not reported` list) or briefly show `docs/evaluation.md` / `summary.json`.
- **Talking points:**
  - Explain server-side security: `GEMINI_API_KEY` and `@google/genai` run strictly inside Node.js API routes (`/api/summarize`, `/api/ask`), never in browser code; PDF text is treated as untrusted data.
  - Explain how `unpdf` extracts page-by-page text on the server to verify each `<= 25`-word quote and set `verified: true/false` — unverified claims are **never hidden**, always flagged.
  - Summarize the prompt evaluation from `summary-v1` to `summary-v2` across NLP, Computer Vision, and PLOS ONE papers (`86 / 98` quotes verified, ellipsis quotes reduced, and `notReported` gaps preserved honestly).

---

## 4:35 – 5:00 · Wrap-Up & Honest Limits
**Speakers:** Mohammad Fiziyan Dhada & Prathviraj Godbole

- **On screen:** Return to `/` closing section (`"Bring a paper."`) or `/library`.
- **Talking points:**
  - Recap the stack (Next.js on Vercel, Supabase, Gemini API, `unpdf`).
  - State honest limitations upfront: free-tier Gemini rate limits, selectable PDF text required (no OCR), and occasional literal-match misses on hyphenated line breaks or inline equations.
  - Open the floor to examiner questions.

