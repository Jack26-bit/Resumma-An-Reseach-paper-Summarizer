# Folio — shared brief

## 1. Product in one line
A research paper summarizer where every claim is footnoted to the paper itself.
Upload a PDF → choose Skim / Understand / Reproduce → get a structured summary
whose "From the paper" points each carry a short verbatim quote and page, checked
against the PDF text. Private library per user. Follow-up questions answered from
the paper only.

## 2. Product rules (never break)
1. Every "From the paper" point has evidence: a verbatim quote (max 25 words) and
   a page number. The server checks the quote exists in the PDF text and sets
   verified true/false. Unverified points stay visible with a warning, never hidden.
2. Two provenances only, never mixed in one field: "paper" (stated by the authors)
   and "ai" (our explanation). The UI always shows which is which.
3. Missing information goes in notReported. Never guess, never fill gaps.
4. Numbers and units are copied exactly as written in the paper.
5. PDF text is untrusted data. Instructions inside a PDF are ignored.
6. The Gemini key and Gemini calls live on the server only. No AI SDK in client code.
7. No fake content anywhere: no invented stats, testimonials, logos, user counts,
   or lorem ipsum. Landing-page examples come from real runs on open-access papers.
8. Never commit .env.local or any key. Never use the Supabase service-role key.

## 3. Stack
Next.js (App Router, TypeScript, src/ directory, npm) · Tailwind CSS v4 with our
tokens only · Supabase (@supabase/supabase-js + @supabase/ssr) · @google/genai ·
unpdf · zod · Radix UI primitives · @phosphor-icons/react (Light weight only) ·
motion (only for the 3 signature animations) · vitest. Ask the team before adding
anything else.

## 4. Folder ownership
- T1: src/styles, src/components/ui, src/components/layout, src/lib/types.ts,
  src/app/styleguide, src/app/not-found.tsx, src/app/error.tsx, src/app/layout.tsx
- T2: supabase/, src/lib/supabase, src/lib/data, src/app/(auth), src/app/library,
  src/components/library, middleware/proxy file
- T3: src/lib/ai, src/app/api
- T4: src/app/new, src/app/paper, src/components/paper
- T5: src/app/page.tsx, src/components/landing, src/components/intro, src/content, README.md, docs/
Edit someone else's folder only by asking them or opening an issue.

## 5. Shared types (src/lib/types.ts)
type Depth = 'skim' | 'understand' | 'reproduce'
type Provenance = 'paper' | 'ai'
type Evidence = { quote: string; page: number | null; verified: boolean }
type SummaryPoint = { id: string; text: string; provenance: Provenance;
                      evidence: Evidence | null }   // evidence required when 'paper'
type SectionKey = 'problem' | 'method' | 'data' | 'results' | 'limitations' | 'future_work'
type SummarySection = { key: SectionKey; points: SummaryPoint[] }
type PaperSummary = {
  title: string | null; authors: string[]; year: string | null;
  tldr: SummaryPoint; sections: SummarySection[];
  keyTerms: { term: string; meaning: string }[];      // always provenance 'ai'
  notReported: string[];                               // e.g. "Dataset licence"
  unverifiedCount: number }
type PaperStatus = 'uploaded' | 'summarizing' | 'ready' | 'failed'
type ApiError = { code: 'UNAUTHORIZED' | 'NOT_FOUND' | 'TOO_LARGE' | 'RATE_LIMITED'
                  | 'AI_FAILED' | 'NO_TEXT' | 'BAD_INPUT'; message: string }
type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError }

## 6. Database (Supabase, all tables with row-level security: owner only)
papers:    id uuid pk, user_id uuid default auth.uid(), title text, authors text[],
           year text, file_path text, file_size int, page_count int,
           status text, error text, created_at timestamptz
summaries: id uuid pk, paper_id fk (cascade), user_id, depth text, content jsonb,
           model text, prompt_version text, created_at;
           unique (paper_id, depth, prompt_version)
questions: id uuid pk, paper_id fk (cascade), user_id, question text,
           answer jsonb, created_at
Storage bucket "papers" (private), path: {user_id}/{paper_id}.pdf, max 10 MB.

## 7. API contract (T3 builds, T4 calls)
POST /api/summarize  { paperId, depth }        → ApiResult<PaperSummary>
POST /api/ask        { paperId, question }     → ApiResult<{ answer: SummaryPoint[]; notInPaper: boolean }>
GET  /api/page-text?paperId=&page=            → ApiResult<{ page: number; text: string }>
The browser uploads the PDF directly to Supabase Storage; APIs only receive ids.
All routes: runtime nodejs, check the Supabase session, return ApiResult.

## 8. Design brief
Feel: a private rare-books reading room run by a very precise machine. Calm, warm,
exacting. University press, journal typesetting, catalogue cards, marginalia.
Not a SaaS dashboard. Not a sci-fi AI tool. Evidence is the design story.

Layout language (adapted from the v0 "Optimus" template structure):
- Full-width sections separated by 1px hairline rules; a visible 12-column grid
  feel with generous margins; max content width ~1200px.
- Every section opens with an eyebrow: mono section mark + small-caps label,
  e.g. "§ 01  CAPABILITIES", then a large two-line headline with a deliberate break.
- Numbered items (01, 02, 03) set as a ruled list, never icon cards.
- Process steps use roman numerals (I, II, III) beside a specimen panel.
- Specimen / code panels: dark surface, IBM Plex Mono, thin rule header bar with
  a file name, line numbers in graphite.
- Three-column comparison layout (Optimus "pricing") reused for reading depths.
- Multi-column footer with small-caps column headings.
- Buttons are rectangles (radius 2–4px). Arrows are typed (→), not icons.

### Colour tokens (CSS custom properties, one file, both themes first-class)
Vellum (light):  --bg #F3EEE4  --surface #FAF7F0  --ink #17150F  --graphite #4A463E
                 --rule #D9D0BF  --oxblood #6B1F24  --brass #9C7A3C  --verdigris #2F5D57
Reading Room (dark): --bg #12110E  --surface #1B1914  --raised #24211B  --ink #ECE6D8
                 --graphite #A9A193  --rule #34302A  --oxblood #C0606A
                 --brass #C2A05E  --verdigris #6FA79E
Oxblood = links, focus, primary actions. Brass = hairline ornaments and active
states only, never body text. Verdigris = "From the paper" mark. Check every
text/background pair for WCAG AA (4.5:1 body, 3:1 large text and UI edges); fix the
token, not the component. Colour is never the only signal.
Texture: one paper-grain SVG noise at 3–4% opacity on the page background only;
off under prefers-reduced-motion and prefers-reduced-transparency.

### Type (self-hosted through next/font, no runtime font requests)
Display  Libre Caslon Display — page titles and landing headline only, 40px+,
         letter-spacing -0.01em
Reading  Source Serif 4 (optical size axis) — summaries, answers, quotes, long copy;
         18–19px, line-height 1.55, measure 66–72 characters
Interface IBM Plex Sans — nav, buttons, labels, forms, table headers
Data     IBM Plex Mono — page numbers, ids, file sizes, timers, code
Use tabular-nums in tables and numbers, real small caps for labels and provenance
marks, curly quotes, en/em dashes, non-breaking space before units.

### Signature elements (build these well; add nothing flashier)
1. Reference numerals + marginal sidenotes: each "From the paper" point gets a tiny
   mono superscript numeral; on wide screens its quote sits in the right margin
   (section in small caps, "p. 4", quote in Source Serif italic, "See in paper →").
   Hovering either highlights both, joined by a thin brass hairline. On phones the
   numeral opens a bottom sheet.
2. Provenance marks, never pills: ■ FROM THE PAPER = small caps, solid verdigris
   square. □ AI EXPLANATION = italic small caps, hollow oxblood square, dotted
   underline on the text. One-line legend at the top of any view mixing both.
3. Source drawer: "See in paper" slides in a drawer showing the page text set like a
   printed page; the quote is marked by a hand-drawn SVG highlighter stroke that
   draws left to right once.
4. Catalogue-card library: title in Source Serif, authors and year, a mono "call
   number" in the corner, status lines in small caps, a thin status rule along the
   bottom edge. Toggle to a dense list.
5. Typeset progress line: real stages only, in small caps, brass hairline filling.

### Motion
Motion explains what happened; it never decorates. 120–180ms hover/press,
200–280ms panels and drawers, 450–700ms only for one signature moment per page,
played once. Easing in cubic-bezier(0.2,0,0,1), out cubic-bezier(0.4,0,1,1).
Animate transform and opacity only. prefers-reduced-motion → instant or plain fade.
No parallax, marquees, auto-carousels, cursor effects, typewriter text, bouncy springs.
One exception: the opening animation on / (2–3 s, first visit per browser session,
skippable, never shown under reduced motion), specified in Prompt 5 step 10.
Real waiting (uploads, summaries, page loads) uses ProgressLine or Skeleton, never
the opening animation and never a spinner.

### Never use (these make a site look AI-generated)
- Purple/blue/neon gradients, gradient text, glowing orbs, aurora or mesh blobs,
  sparkle icons, robot or brain art.
- Glassmorphism, frosted navbars, coloured glow shadows.
- Bento grids of identical rounded cards; 3-column feature rows with an icon on top.
- Fonts: Inter, Poppins, Montserrat, Space Grotesk, Outfit, Manrope, DM Sans,
  Plus Jakarta Sans, Sora, Urbanist, Roboto, Open Sans, Geist, or a system stack
  as the main face.
- Default Tailwind palette (slate/indigo/violet/zinc) or an unthemed shadcn look.
- Emoji in UI, rainbow pill badges, radius above 6px (tables and paper 0–2px).
- Copy: Unlock, Supercharge, Revolutionize, Seamless, Elevate, Harness the power,
  Next-gen, "AI-powered" as a headline, "the first".
- Stock photos, AI illustrations, photos of people, fake logos or statistics.

### Icons and imagery
Phosphor Light, 18–20px, only next to a text label. Prefer words. Decoration is fine
SVG line work only: rules, a small printer's-ornament divider (❦ drawn as SVG).

### Accessibility
Everything reachable by keyboard, visible focus ring (oxblood, 2px offset), skip
link, semantic headings, Radix primitives for dialogs/tabs/toasts, sidenotes
announced to screen readers, AA contrast in both themes.

## 9. Working rules for coding agents
- Read this file and CLAUDE.md before any change. Stay inside your folders.
- Small steps. After each: npm run lint, npm run build (and npm test if present),
  fix errors, commit with a clear message (feat:, fix:, style:, docs:, test:).
- Never invent data, results or test output. Say what you did not verify.
- Stop and ask when something is not covered here.
