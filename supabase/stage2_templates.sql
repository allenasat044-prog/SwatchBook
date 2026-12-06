-- Swatchbook: Stage 2 (templates, categories, screenshot storage).
-- Run once in Supabase → SQL Editor, after schema.sql.

-- 1. Categories (parent_id is ready for sub-categories in Stage 3)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete cascade,
  slug text not null unique,
  name text not null,
  sort_order int not null default 0
);

alter table public.categories enable row level security;

drop policy if exists "Members read categories" on public.categories;
create policy "Members read categories"
  on public.categories for select to authenticated
  using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.categories (slug, name, sort_order) values
  ('landing-pages',        'Landing Pages',            1),
  ('dashboards',           'Dashboards',               2),
  ('auth',                 'Authentication & Login',   3),
  ('navigation-sidebars',  'Navigation & Sidebars',    4),
  ('hero-sections',        'Hero Sections',            5),
  ('cards-components',     'Cards & Components',       6),
  ('admin-panels',         'Admin Panels',             7),
  ('mobile-ui',            'Mobile Application UI',    8),
  ('portfolio',            'Portfolio Websites',       9),
  ('animations',           'Animations & Interactions',10)
on conflict (slug) do nothing;

-- 2. Templates
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  description text check (description is null or char_length(description) <= 2000),
  category_id uuid not null references public.categories(id) on delete restrict,
  tags text[] not null default '{}' check (cardinality(tags) <= 10),
  prompt text not null check (char_length(prompt) between 1 and 20000),
  reference_url text check (reference_url is null or reference_url ~* '^https?://'),
  screenshot_path text,
  code_html text check (code_html is null or char_length(code_html) <= 200000),
  author_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  copy_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists templates_category_idx on public.templates (category_id);
create index if not exists templates_author_idx on public.templates (author_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists templates_set_updated_at on public.templates;
create trigger templates_set_updated_at
  before update on public.templates
  for each row execute function public.set_updated_at();

alter table public.templates enable row level security;

drop policy if exists "Members read templates" on public.templates;
create policy "Members read templates"
  on public.templates for select to authenticated
  using (true);

drop policy if exists "Members add own templates" on public.templates;
create policy "Members add own templates"
  on public.templates for insert to authenticated
  with check (author_id = auth.uid());

drop policy if exists "Owners and admins edit templates" on public.templates;
create policy "Owners and admins edit templates"
  on public.templates for update to authenticated
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

drop policy if exists "Owners and admins delete templates" on public.templates;
create policy "Owners and admins delete templates"
  on public.templates for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- 3. Screenshot storage. Public bucket (images load with a plain <img>),
-- files live under <user id>/<random uuid>.<ext> so links are unguessable.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('screenshots', 'screenshots', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members read screenshots" on storage.objects;
create policy "Members read screenshots"
  on storage.objects for select to authenticated
  using (bucket_id = 'screenshots');

drop policy if exists "Members upload own screenshots" on storage.objects;
create policy "Members upload own screenshots"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'screenshots'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Owners and admins delete screenshots" on storage.objects;
create policy "Owners and admins delete screenshots"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'screenshots'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
