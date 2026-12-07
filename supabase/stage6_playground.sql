-- Swatchbook: Stage 6 (playground kits).
-- Run once in Supabase → SQL Editor, after stage5_themes.sql.

create table if not exists public.kits (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  description text check (description is null or char_length(description) <= 500),
  theme_id uuid references public.themes(id) on delete set null,
  -- {"loading": "<template id>", "landing": "...", "login": "...", "dashboard": "...", "navbar": "..."}
  slots jsonb not null default '{}'::jsonb
    check (jsonb_typeof(slots) = 'object' and octet_length(slots::text) <= 2000),
  is_shared boolean not null default false,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists kits_author_idx on public.kits (author_id);

drop trigger if exists kits_set_updated_at on public.kits;
create trigger kits_set_updated_at
  before update on public.kits
  for each row execute function public.set_updated_at();

alter table public.kits enable row level security;
grant select, insert, update, delete on public.kits to authenticated;

-- Private to the author unless shared with the team.
drop policy if exists "Read own or shared kits" on public.kits;
create policy "Read own or shared kits"
  on public.kits for select to authenticated
  using (is_shared or author_id = auth.uid());

drop policy if exists "Add own kits" on public.kits;
create policy "Add own kits"
  on public.kits for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists "Edit own kits" on public.kits;
create policy "Edit own kits"
  on public.kits for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

-- Authors can delete their kits; admins can remove shared ones.
drop policy if exists "Delete own kits or admin shared" on public.kits;
create policy "Delete own kits or admin shared"
  on public.kits for delete to authenticated
  using (author_id = auth.uid() or (public.is_admin() and is_shared));
