---
trigger: always_on
description: Folio project brief, folder ownership, and working rules
---

# Folio

Read docs/BRIEF.md before any change.

## Project
Folio is a research paper summarizer built with Next.js (App Router, TypeScript), Supabase, the Gemini API, and Vercel, where every claim from a paper carries a verbatim quote and page reference checked against the PDF text.

## Folder Ownership
Edit only inside your assigned folders unless you ask the owner or open an issue:
- T1: `src/styles`, `src/components/ui`, `src/components/layout`, `src/lib/types.ts`, `src/app/styleguide`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/layout.tsx`
- T2: `supabase/`, `src/lib/supabase`, `src/lib/data`, `src/app/(auth)`, `src/app/library`, `src/components/library`, middleware/proxy file
- T3: `src/lib/ai`, `src/app/api`
- T4: `src/app/new`, `src/app/paper`, `src/components/paper`
- T5: `src/app/page.tsx`, `src/components/landing`, `src/components/intro`, `src/content`, `README.md`, `docs/`

## Commands
- `npm run dev` — start local dev server
- `npm run lint` — run ESLint
- `npm run build` — build for production
- `npm test` — run tests (when configured)
