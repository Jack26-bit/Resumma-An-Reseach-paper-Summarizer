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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
