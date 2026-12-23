-- Swatchbook Stage 10: comments. Run once in Supabase → SQL Editor.
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.templates(id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists comments_template_idx on public.comments (template_id, created_at);

alter table public.comments enable row level security;
revoke all on public.comments from anon, authenticated;
grant select, insert, delete on public.comments to authenticated;

drop policy if exists "Members read comments" on public.comments;
create policy "Members read comments" on public.comments for select to authenticated using (true);
drop policy if exists "Members add own comments" on public.comments;
create policy "Members add own comments" on public.comments for insert to authenticated
  with check (author_id = auth.uid());
drop policy if exists "Authors and admins delete comments" on public.comments;
create policy "Authors and admins delete comments" on public.comments for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- Keeps a count on each template so the browse page can sort by it.
alter table public.templates add column if not exists comment_count int not null default 0;

create or replace function public.sync_comment_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.templates
  set comment_count = (select count(*) from public.comments c
                       where c.template_id = coalesce(new.template_id, old.template_id))
  where id = coalesce(new.template_id, old.template_id);
  return null;
end $$;

drop trigger if exists comments_count on public.comments;
create trigger comments_count after insert or delete on public.comments
  for each row execute function public.sync_comment_count();
