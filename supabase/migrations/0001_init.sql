-- Folio initial schema, row-level security policies, and private PDF storage bucket.
-- Implements docs/BRIEF.md section 6.

-- =============================================================================
-- 1. Tables
-- =============================================================================

create table if not exists public.papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text,
  authors text[] not null default '{}',
  year text,
  file_path text,
  file_size int check (file_size is null or (file_size >= 0 and file_size <= 10485760)),
  page_count int check (page_count is null or page_count >= 0),
  status text not null default 'uploaded'
    check (status in ('uploaded', 'summarizing', 'ready', 'failed')),
  error text,
  created_at timestamptz not null default now()
);

create table if not exists public.summaries (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  depth text not null check (depth in ('skim', 'understand', 'reproduce')),
  content jsonb not null,
  model text,
  prompt_version text,
  created_at timestamptz not null default now(),
  unique (paper_id, depth, prompt_version)
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.papers(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  question text not null,
  answer jsonb not null,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 2. Indexes
-- =============================================================================

create index if not exists papers_user_id_idx on public.papers (user_id);
create index if not exists summaries_user_id_idx on public.summaries (user_id);
create index if not exists summaries_paper_id_idx on public.summaries (paper_id);
create index if not exists questions_user_id_idx on public.questions (user_id);
create index if not exists questions_paper_id_idx on public.questions (paper_id);

-- =============================================================================
-- 3. Row-Level Security (owner-only access on all tables)
-- =============================================================================

alter table public.papers enable row level security;
alter table public.summaries enable row level security;
alter table public.questions enable row level security;

-- Grant table-level privileges to authenticated users (RLS policies below enforce owner-only access).
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.papers to authenticated;
grant select, insert, update, delete on table public.summaries to authenticated;
grant select, insert, update, delete on table public.questions to authenticated;
revoke all on table public.papers, public.summaries, public.questions from anon;

-- papers: allow an authenticated user to read only their own paper rows.
create policy "papers_select_own"
  on public.papers
  for select
  to authenticated
  using (user_id = auth.uid());

-- papers: allow an authenticated user to insert paper rows owned by themselves.
create policy "papers_insert_own"
  on public.papers
  for insert
  to authenticated
  with check (user_id = auth.uid());

-- papers: allow an authenticated user to update only their own paper rows and prevent reassigning ownership.
create policy "papers_update_own"
  on public.papers
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- papers: allow an authenticated user to delete only their own paper rows.
create policy "papers_delete_own"
  on public.papers
  for delete
  to authenticated
  using (user_id = auth.uid());

-- summaries: allow an authenticated user to read only summaries belonging to their user_id.
create policy "summaries_select_own"
  on public.summaries
  for select
  to authenticated
  using (user_id = auth.uid());

-- summaries: allow an authenticated user to insert summaries only for themselves and for a paper they own.
create policy "summaries_insert_own"
  on public.summaries
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.papers p
      where p.id = paper_id and p.user_id = auth.uid()
    )
  );

-- summaries: allow an authenticated user to update only their own summaries without moving them to another user or paper they do not own.
create policy "summaries_update_own"
  on public.summaries
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.papers p
      where p.id = paper_id and p.user_id = auth.uid()
    )
  );

-- summaries: allow an authenticated user to delete only their own summaries.
create policy "summaries_delete_own"
  on public.summaries
  for delete
  to authenticated
  using (user_id = auth.uid());

-- questions: allow an authenticated user to read only follow-up Q&A rows belonging to their user_id.
create policy "questions_select_own"
  on public.questions
  for select
  to authenticated
  using (user_id = auth.uid());

-- questions: allow an authenticated user to insert follow-up Q&A rows only for themselves and for a paper they own.
create policy "questions_insert_own"
  on public.questions
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.papers p
      where p.id = paper_id and p.user_id = auth.uid()
    )
  );

-- questions: allow an authenticated user to update only their own follow-up Q&A rows without reassigning them to another user or paper.
create policy "questions_update_own"
  on public.questions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.papers p
      where p.id = paper_id and p.user_id = auth.uid()
    )
  );

-- questions: allow an authenticated user to delete only their own follow-up Q&A rows.
create policy "questions_delete_own"
  on public.questions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- =============================================================================
-- 4. Private Storage Bucket ("papers") & Object Policies
-- =============================================================================

-- Private bucket storing uploaded PDFs at {user_id}/{paper_id}.pdf (10 MB max, application/pdf only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'papers',
  'papers',
  false,
  10485760,
  array['application/pdf']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Note: RLS is already enabled on storage.objects by Supabase's managed storage role.

-- storage.objects: allow an authenticated user to read or create signed URLs only for PDFs inside their own {auth.uid()}/ folder in the "papers" bucket.
create policy "papers_bucket_select_own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'papers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- storage.objects: allow an authenticated user to upload PDFs only into their own {auth.uid()}/ folder in the "papers" bucket.
create policy "papers_bucket_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'papers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- storage.objects: allow an authenticated user to delete only PDFs inside their own {auth.uid()}/ folder in the "papers" bucket.
create policy "papers_bucket_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'papers'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
