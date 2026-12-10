# Folio

A research paper summarizer where every claim is footnoted to the paper itself.

> **Live URL:** _TODO — add Vercel production URL after deployment (see [docs/release.md](docs/release.md))_

![Folio landing page in Vellum theme](docs/screenshots/landing-vellum-1440.png)

## Features

- **Three reading depths:** `Skim` (under 200 words for triage), `Understand` (2–4 claims per section paired with plain-language AI context and glossary), and `Reproduce` (datasets, splits, hyperparameters, metrics, hardware, and omitted details).
- **Server-checked quotes:** Every `"From the paper"` claim carries a verbatim quote (max 25 words) and 1-based PDF page number checked against extracted PDF text via `unpdf`. Unverified quotes stay visible with a warning (`unverifiedCount`), never hidden.
- **Explicit provenance:** Author claims (`■ FROM THE PAPER`) and model explanations (`□ AI EXPLANATION`, dotted underline) are never mixed in the same field.
- **Honest gap reporting:** Omitted details (e.g. dataset licence, hardware cost, training time) are listed in `Not reported` rather than guessed.
- **Marginalia & Source Drawer:** Reference numerals pair with marginal sidenotes on wide screens (or bottom sheets on phones) and open a printed-page Source Drawer with a hand-drawn SVG quote highlighter and a 60-second signed link to the original PDF.
- **Paper-grounded Q&A:** Ask follow-up questions answered from the extracted pages only; questions outside the paper return `notInPaper: true`.
- **Private library:** Per-user Supabase Auth and Postgres row-level security (`papers`, `summaries`, `questions`) plus a private `papers` storage bucket, catalogue cards or dense list view, Markdown export, and `Vellum` / `Reading Room` themes.

## Architecture

```mermaid
flowchart LR
  Browser["Browser (Next.js Client)"]
  Vercel["Next.js App Router on Vercel"]
  SupaAuth["Supabase Auth"]
  SupaDB["Supabase Postgres (RLS)"]
  SupaStorage["Supabase Storage (private 'papers' bucket)"]
  Gemini["Google Gemini API"]
  Unpdf["unpdf (quote & page verification)"]

  Browser -- "Pages, RSC & Auth session" --> Vercel
  Browser -- "Direct PDF upload (<= 10 MB)" --> SupaStorage
  Browser -- "POST /api/summarize, /api/ask, GET /api/page-text" --> Vercel
  Vercel -- "Session & RLS queries" --> SupaAuth
  Vercel -- "Papers, summaries, questions" --> SupaDB
  Vercel -- "Download PDF by paperId" --> SupaStorage
  Vercel -- "PDF bytes + JSON schema (server-only)" --> Gemini
  Vercel -- "Extract pages & verify quotes" --> Unpdf
```

## Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/prathvicodes07/Resumma-An-Reseach-paper-Summarizer.git
   cd Resumma-An-Reseach-paper-Summarizer
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in `.env.local` using the variables listed below (never commit `.env.local`).

4. **Run the SQL migrations in Supabase**

   In your Supabase project's **SQL Editor**, run the migrations in order:
   - `supabase/migrations/0001_init.sql` (tables, indexes, RLS policies, private `papers` bucket + storage policies)
   - `supabase/migrations/0002_grant_authenticated.sql` (table grants for `authenticated` role)

5. **Start the development server**

   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Scope | Required | Description |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | Yes | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Yes | Your Supabase anon/publishable key |
| `GEMINI_API_KEY` | Server only | Yes | Google Gemini API key (never exposed to browser) |
| `GEMINI_MODEL` | Server only | No | Gemini model ID; defaults to `gemini-3.5-flash-lite` in `src/lib/ai/gemini.ts` |

## Folder Ownership

| Owner | Paths |
|---|---|
| **Teammate 1** | `src/styles`, `src/components/ui`, `src/components/layout`, `src/lib/types.ts`, `src/app/styleguide`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/layout.tsx` |
| **Teammate 2** | `supabase/`, `src/lib/supabase`, `src/lib/data`, `src/app/(auth)`, `src/app/library`, `src/components/library`, `src/proxy.ts` |
| **Teammate 3** | `src/lib/ai`, `src/app/api` |
| **Teammate 4** | `src/app/new`, `src/app/paper`, `src/components/paper` |
| **Teammate 5** | `src/app/page.tsx`, `src/components/landing`, `src/components/intro`, `src/content`, `README.md`, `docs/` |

## Team

Built by **Team Pineapple**, REVA University:

- **Mohammad Fiziyan Dhada** — Team leader; Foundation and design system (Teammate 1)
- **Neeraj Kiran Janakula** — Supabase: auth, data and library (Teammate 2)
- **Mithun T** — Gemini summarizer engine (Teammate 3)
- **Nithish Kumar** — Upload flow and reading view (Teammate 4)
- **Prathviraj Godbole** — Landing, opening animation, deployment and docs (Teammate 5)

## Known Limitations

- **Free-tier Gemini limits:** Summaries and Q&A use Google's Gemini API on its free tier (`429` rate limits can occur under heavy use, and multi-page PDFs can occasionally encounter transient `503` errors; avoid uploading confidential work).
- **Selectable PDF text required:** Scanned image-only PDFs without embedded text return `NO_TEXT` (no OCR fallback is built in); maximum upload size is `10 MB`.
- **Literal quote matching:** `unpdf` substring verification can mark a quote `verified: false` when column line breaks introduce hyphenation or when inline math formulas extract with different spacing (see [docs/evaluation.md](docs/evaluation.md)).
- **Specimen abstract excerpt:** `src/content/specimen.json` does not yet include the full `abstract` string field; the landing-page Evidence Trail shows the verified page 1 quotes from that specimen run with a marked `TODO` notice until added.

## Credits

- **Typefaces:** [Libre Caslon Display](https://fonts.google.com/specimen/Libre+Caslon+Display), [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4), [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans), and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) licensed under the **SIL Open Font License (OFL)**.
- **Inspiration:** Inspired by [ResearchBridge](https://github.com/Jack26-bit/ResearchBridge) by `Jack26-bit` (_TODO: add author display name_).
