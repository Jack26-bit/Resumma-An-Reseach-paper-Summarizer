# Release Record — Folio

Status: **Pending live Vercel deployment and production E2E verification.**

## 1. Deployment Configuration

- **GitHub repository:** `prathvicodes07/Resumma-An-Reseach-paper-Summarizer` (production branch: `main`)
- **Framework preset:** Next.js (App Router, `next build` / `npm run build`)
- **Production URL:** _TODO — fill after first Vercel deployment_
- **Preview deployments:** Enabled automatically for every pull request via Vercel Git integration

### Required Environment Variables (Production + Preview)

| Name | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Production, Preview | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production, Preview | Supabase public anon/publishable key |
| `GEMINI_API_KEY` | Production, Preview (server-only) | Google Gemini API key |
| `GEMINI_MODEL` | Production, Preview (server-only) | Gemini model ID (code default: `gemini-3.5-flash-lite`; `gemini-3.1-flash-lite` used in [evaluation.md](evaluation.md) and [specimen.json](../src/content/specimen.json)) |

### Vercel & Supabase Runtime Notes (verified in codebase)

- [summarize/route.ts](../src/app/api/summarize/route.ts) and [ask/route.ts](../src/app/api/ask/route.ts) export `maxDuration = 60`.
- [papers.ts](../src/lib/data/papers.ts) (`uploadPaperPdf`) uploads PDFs directly from the browser to the private Supabase Storage `"papers"` bucket (`<= 10 MB`), avoiding Vercel's 4.5 MB serverless request-body limit.
- SQL migrations in [0001_init.sql](../supabase/migrations/0001_init.sql) and [0002_grant_authenticated.sql](../supabase/migrations/0002_grant_authenticated.sql) must be applied to the target Supabase project.
- Supabase Auth **Site URL** and **Redirect URLs** must include the Vercel production URL and `https://*-<vercel-scope>.vercel.app/**` preview pattern.

---

## 2. Production End-to-End Verification Checklist

_Not yet executed. Record only real observed outcomes after deploying to Vercel._

| Check | Status | Observed notes |
|---|---|---|
| Fresh account sign up (`/signup`) | Pending | — |
| Upload real open-access PDF (`/new`, e.g. `1706.03762.pdf` or `plos-pone-0195027.pdf`) | Pending | — |
| Generate `Understand` summary (`/paper/[id]`) | Pending | — |
| Open source drawer & verify highlight (`See in paper →`) | Pending | — |
| Ask a follow-up question (`Ask` tab) | Pending | — |
| Delete the paper & confirm cleanup | Pending | — |
| Vercel Function Logs (`summarize`, `ask`, `page-text`) checked for errors | Pending | — |
| Pull request preview deployment verified | Pending | — |

