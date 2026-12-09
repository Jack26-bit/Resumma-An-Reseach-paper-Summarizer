# Data Helpers (`src/lib/data`)

Typed Supabase data helpers for papers, PDF storage, and summaries. Every helper checks the signed-in user and returns `ApiResult<T>` from `src/lib/types.ts` (`{ ok: true, data }` or `{ ok: false, error: { code, message } }`).

## Browser vs. Server Imports

- **Client Components** (including browser PDF uploads on `/new` and library actions): import from `@/lib/data/papers`.
- **Server Components, Server Actions, and Route Handlers** (`/api/*`, `/library`, `/paper/[id]`): import from `@/lib/data/papers.server` (which automatically binds the request-scoped `cookies()` Supabase client), or pass a server client explicitly as the optional trailing `client` argument to `@/lib/data/papers`.

## Helpers

### `createPaper({ title?, fileSize? })`
- **Returns:** `Promise<ApiResult<PaperRow>>`
- Inserts a row in `public.papers` with `status: "uploaded"` and `user_id` set to the authenticated user. Validates `fileSize` against the 10 MB (`10485760` bytes) limit (`TOO_LARGE` / `BAD_INPUT`).

### `uploadPaperPdf(paperId, file)`
- **Returns:** `Promise<ApiResult<PaperRow>>`
- **Browser-only upload path:** validates `file` is `application/pdf` and `<= 10 MB`, then uploads directly from the browser to the private `"papers"` bucket at `{user_id}/{paper_id}.pdf` (avoiding Vercel's 4.5 MB request body limit) and updates `papers.file_path`. Rolls back the uploaded object if the row update fails.

### `listPapers()`
- **Returns:** `Promise<ApiResult<PaperListItem[]>>`
- Lists the signed-in user's papers ordered newest first (`created_at DESC`), including `depths: Depth[]` derived from `summaries(depth)` in canonical order (`skim`, `understand`, `reproduce`).

### `getPaper(id)`
- **Returns:** `Promise<ApiResult<PaperRow>>`
- Fetches a single paper row by ID (scoped by RLS to the owner). Returns `NOT_FOUND` when missing or owned by another user.

### `getSummaries(paperId)`
- **Returns:** `Promise<ApiResult<SummaryRow[]>>`
- Fetches all stored summaries for `paperId` ordered by `created_at ASC`, with `content` typed as `PaperSummary`.

### `getSignedPdfUrl(paperId)`
- **Returns:** `Promise<ApiResult<string>>`
- Verifies ownership and `file_path`, then returns a 60-second signed URL for downloading or reading the PDF from the private `"papers"` bucket.

### `deletePaper(id)`
- **Returns:** `Promise<ApiResult<{ id: string }>>`
- Removes `{user_id}/{paper_id}.pdf` from `"papers"` storage first (when `file_path` is set), then deletes the `papers` row (cascading to `summaries` and `questions`).

### `updatePaperStatus(paperId, status, patch?)`
- **Returns:** `Promise<ApiResult<PaperRow>>`
- Updates `status` (`"uploaded" | "summarizing" | "ready" | "failed"`) and optional fields (`error`, `title`, `authors`, `year`, `pageCount`). Clears `error` automatically when transitioning to a non-failed status unless `patch.error` is explicitly passed.
