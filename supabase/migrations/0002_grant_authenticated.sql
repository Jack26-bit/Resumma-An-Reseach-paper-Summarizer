-- Grant table-level privileges to `authenticated` on Folio tables.
-- RLS policies in 0001_init.sql enforce owner-only (user_id = auth.uid()) row access.

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.papers to authenticated;
grant select, insert, update, delete on table public.summaries to authenticated;
grant select, insert, update, delete on table public.questions to authenticated;
revoke all on table public.papers, public.summaries, public.questions from anon;
