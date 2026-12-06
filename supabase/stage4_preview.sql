-- Swatchbook: Stage 4 (live preview).
-- Run once in Supabase → SQL Editor, after stage3_browse.sql.

-- 1. Table access for logged-in members (Row Level Security still decides who sees what).
--    Safe to run again; also covers tables created by later SQL files.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.app_settings from anon, authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

-- 2. Lets the browse page show a "Live preview" badge without downloading every template's code.
alter table public.templates
  add column if not exists has_code boolean
  generated always as (code_html is not null and length(btrim(code_html)) > 0) stored;
