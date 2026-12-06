-- Swatchbook: Stage 3 (sub-categories, more categories, favorites, copy counter).
-- Run once in Supabase → SQL Editor, after stage2_templates.sql.

-- 1. Extra top-level categories (Loading and Themes feed the Playground later)
insert into public.categories (slug, name, sort_order) values
  ('loading-skeletons', 'Loading & Skeletons',   11),
  ('themes-styles',     'Themes & Styles',       12),
  ('forms-inputs',      'Forms & Inputs',        13),
  ('tables-data',       'Tables & Data',         14),
  ('e-commerce',        'E-commerce',            15),
  ('modals-overlays',   'Modals & Overlays',     16),
  ('pricing-footers',   'Pricing & Footers',     17)
on conflict (slug) do nothing;

-- 2. Sub-categories. Slug becomes <parent-slug>-<name>, e.g. hero-sections-3d.
insert into public.categories (parent_id, slug, name, sort_order)
select p.id,
       p.slug || '-' || trim(both '-' from lower(regexp_replace(v.name, '[^a-zA-Z0-9]+', '-', 'g'))),
       v.name,
       v.sort_order
from (values
  ('landing-pages', 'SaaS', 1), ('landing-pages', 'Startup', 2), ('landing-pages', 'Product Launch', 3),
  ('landing-pages', 'Agency', 4), ('landing-pages', 'App Download', 5),
  ('dashboards', 'Analytics', 1), ('dashboards', 'Finance', 2), ('dashboards', 'Project Management', 3),
  ('dashboards', 'Social Media', 4),
  ('auth', 'Login', 1), ('auth', 'Sign Up', 2), ('auth', 'Password Reset', 3), ('auth', 'Two-Factor', 4),
  ('navigation-sidebars', 'Navbar', 1), ('navigation-sidebars', 'Sidebar', 2), ('navigation-sidebars', 'Tabs', 3),
  ('navigation-sidebars', 'Breadcrumbs', 4), ('navigation-sidebars', 'Mega Menu', 5),
  ('hero-sections', '3D', 1), ('hero-sections', 'Gradient', 2), ('hero-sections', 'Minimal', 3),
  ('hero-sections', 'Video', 4), ('hero-sections', 'Animated Text', 5),
  ('cards-components', 'Cards', 1), ('cards-components', 'Buttons', 2), ('cards-components', 'Badges & Chips', 3),
  ('cards-components', 'Accordions', 4), ('cards-components', 'Toasts & Alerts', 5),
  ('admin-panels', 'User Management', 1), ('admin-panels', 'Settings', 2), ('admin-panels', 'Reports', 3),
  ('mobile-ui', 'Onboarding', 1), ('mobile-ui', 'Feed', 2), ('mobile-ui', 'Profile', 3),
  ('mobile-ui', 'Bottom Navigation', 4),
  ('portfolio', 'Developer', 1), ('portfolio', 'Designer', 2), ('portfolio', 'Photography', 3),
  ('portfolio', 'Resume', 4),
  ('animations', 'Scroll Effects', 1), ('animations', 'Hover Effects', 2), ('animations', 'Page Transitions', 3),
  ('animations', 'Background Effects', 4), ('animations', 'Text Effects', 5),
  ('loading-skeletons', 'Spinners', 1), ('loading-skeletons', 'Skeletons', 2),
  ('loading-skeletons', 'Progress Bars', 3), ('loading-skeletons', 'Full-screen Loaders', 4),
  ('themes-styles', 'Dark', 1), ('themes-styles', 'Glassmorphism', 2), ('themes-styles', 'Neumorphism', 3),
  ('themes-styles', 'Brutalist', 4), ('themes-styles', 'Minimal Light', 5), ('themes-styles', 'Gradient', 6),
  ('forms-inputs', 'Forms', 1), ('forms-inputs', 'Inputs', 2), ('forms-inputs', 'Date & Time Pickers', 3),
  ('forms-inputs', 'File Upload', 4),
  ('tables-data', 'Tables', 1), ('tables-data', 'Charts', 2), ('tables-data', 'Timelines', 3),
  ('e-commerce', 'Product Cards', 1), ('e-commerce', 'Product Page', 2), ('e-commerce', 'Cart & Checkout', 3),
  ('modals-overlays', 'Modals', 1), ('modals-overlays', 'Drawers', 2), ('modals-overlays', 'Tooltips & Popovers', 3),
  ('pricing-footers', 'Pricing Tables', 1), ('pricing-footers', 'Footers', 2),
  ('pricing-footers', 'Testimonials', 3), ('pricing-footers', 'FAQ', 4)
) as v(parent_slug, name, sort_order)
join public.categories p on p.slug = v.parent_slug and p.parent_id is null
on conflict (slug) do nothing;

-- 3. Favorites (each member sees and edits only their own)
create table if not exists public.favorites (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  template_id uuid not null references public.templates(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, template_id)
);

alter table public.favorites enable row level security;

drop policy if exists "Read own favorites" on public.favorites;
create policy "Read own favorites"
  on public.favorites for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Add own favorites" on public.favorites;
create policy "Add own favorites"
  on public.favorites for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Remove own favorites" on public.favorites;
create policy "Remove own favorites"
  on public.favorites for delete to authenticated
  using (user_id = auth.uid());

-- 4. Copy counter. Members cannot edit others' templates, so counting goes through a function.
create or replace function public.increment_copy_count(template_id uuid)
returns int
language sql
security definer
set search_path = ''
as $$
  update public.templates
  set copy_count = copy_count + 1
  where id = template_id
  returning copy_count;
$$;

revoke all on function public.increment_copy_count(uuid) from public, anon;
grant execute on function public.increment_copy_count(uuid) to authenticated;

-- Copying should not bump "updated at"
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  if (to_jsonb(new) - 'copy_count' - 'updated_at') is distinct from (to_jsonb(old) - 'copy_count' - 'updated_at') then
    new.updated_at = now();
  end if;
  return new;
end;
$$;

create index if not exists templates_copy_count_idx on public.templates (copy_count desc);
