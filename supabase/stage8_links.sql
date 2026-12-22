-- Swatchbook Stage 8: results from the link checker bot. Run once in Supabase → SQL Editor.
create table if not exists public.link_checks (
  template_id uuid primary key references public.templates(id) on delete cascade,
  url text not null,
  state text not null check (state in ('ok', 'broken', 'unsure')),
  status int,
  detail text,
  checked_at timestamptz not null default now()
);

alter table public.link_checks enable row level security;

drop policy if exists "Members read link checks" on public.link_checks;
create policy "Members read link checks"
  on public.link_checks for select to authenticated using (true);

-- Members only read. The bot (service_role) writes.
grant select on public.link_checks to authenticated;
grant select on public.templates to service_role;
grant select, insert, update on public.link_checks to service_role;
