-- Swatchbook: Stage 5 (themes).
-- Run once in Supabase → SQL Editor, after stage4_preview.sql.

create table if not exists public.themes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  description text check (description is null or char_length(description) <= 300),
  mode text not null default 'light' check (mode in ('light', 'dark')),
  tokens jsonb not null check (jsonb_typeof(tokens) = 'object' and octet_length(tokens::text) <= 4000),
  is_preset boolean not null default false,
  author_id uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists themes_preset_name_idx on public.themes (name) where is_preset;

drop trigger if exists themes_set_updated_at on public.themes;
create trigger themes_set_updated_at
  before update on public.themes
  for each row execute function public.set_updated_at();

alter table public.themes enable row level security;
grant select, insert, update, delete on public.themes to authenticated;

drop policy if exists "Members read themes" on public.themes;
create policy "Members read themes"
  on public.themes for select to authenticated
  using (true);

drop policy if exists "Members add own themes" on public.themes;
create policy "Members add own themes"
  on public.themes for insert to authenticated
  with check (author_id = auth.uid() and is_preset = false);

-- Presets have no author, so only admins can change them.
drop policy if exists "Owners and admins edit themes" on public.themes;
create policy "Owners and admins edit themes"
  on public.themes for update to authenticated
  using ((author_id = auth.uid() and is_preset = false) or public.is_admin())
  with check ((author_id = auth.uid() and is_preset = false) or public.is_admin());

drop policy if exists "Owners and admins delete themes" on public.themes;
create policy "Owners and admins delete themes"
  on public.themes for delete to authenticated
  using ((author_id = auth.uid() and is_preset = false) or public.is_admin());

-- Six preset themes.
insert into public.themes (name, description, mode, tokens, is_preset, author_id) values
('Swatchbook Light', 'Clean cool grays with a cobalt accent.', 'light', $j${
  "--sb-bg": "#f7f8fb", "--sb-surface": "#ffffff", "--sb-text": "#141b2d", "--sb-muted": "#5b657d",
  "--sb-border": "#d3d9e6", "--sb-primary": "#2f4bff", "--sb-primary-text": "#ffffff",
  "--sb-radius": "12px", "--sb-shadow": "0 1px 2px rgba(20,27,45,.06), 0 8px 24px rgba(20,27,45,.08)",
  "--sb-font-body": "'Inter', system-ui, sans-serif", "--sb-font-heading": "'Inter', system-ui, sans-serif"
}$j$::jsonb, true, null),
('Midnight', 'Deep navy with a soft indigo accent.', 'dark', $j${
  "--sb-bg": "#0e1322", "--sb-surface": "#161d31", "--sb-text": "#e7ebf5", "--sb-muted": "#8e99b3",
  "--sb-border": "#262f47", "--sb-primary": "#7c8cff", "--sb-primary-text": "#0e1322",
  "--sb-radius": "12px", "--sb-shadow": "0 8px 30px rgba(0,0,0,.35)",
  "--sb-font-body": "'Inter', system-ui, sans-serif", "--sb-font-heading": "'Inter', system-ui, sans-serif"
}$j$::jsonb, true, null),
('Glass', 'Translucent panels on a deep violet backdrop.', 'dark', $j${
  "--sb-bg": "#1b1035", "--sb-surface": "rgba(255,255,255,0.08)", "--sb-text": "#f5f3ff", "--sb-muted": "#c4b5fd",
  "--sb-border": "rgba(255,255,255,0.18)", "--sb-primary": "#a78bfa", "--sb-primary-text": "#1b1035",
  "--sb-radius": "20px", "--sb-shadow": "0 8px 32px rgba(76,29,149,.45)",
  "--sb-font-body": "'Plus Jakarta Sans', system-ui, sans-serif", "--sb-font-heading": "'Plus Jakarta Sans', system-ui, sans-serif"
}$j$::jsonb, true, null),
('Paper', 'Warm paper tones with serif headings.', 'light', $j${
  "--sb-bg": "#f4efe6", "--sb-surface": "#fffdf8", "--sb-text": "#2b2a28", "--sb-muted": "#6f6a60",
  "--sb-border": "#ddd5c5", "--sb-primary": "#c2410c", "--sb-primary-text": "#ffffff",
  "--sb-radius": "6px", "--sb-shadow": "0 1px 0 rgba(43,42,40,.08)",
  "--sb-font-body": "'Source Serif 4', Georgia, serif", "--sb-font-heading": "'Fraunces', Georgia, serif"
}$j$::jsonb, true, null),
('Brutalist', 'Hard edges, black borders and offset shadows.', 'light', $j${
  "--sb-bg": "#f4f4f0", "--sb-surface": "#ffffff", "--sb-text": "#000000", "--sb-muted": "#3f3f3f",
  "--sb-border": "#000000", "--sb-primary": "#ffe14d", "--sb-primary-text": "#000000",
  "--sb-radius": "0px", "--sb-shadow": "6px 6px 0 #000000",
  "--sb-font-body": "'Space Grotesk', system-ui, sans-serif", "--sb-font-heading": "'Space Grotesk', system-ui, sans-serif"
}$j$::jsonb, true, null),
('Forest', 'Dark green with a fresh mint accent.', 'dark', $j${
  "--sb-bg": "#0f1f17", "--sb-surface": "#16301f", "--sb-text": "#e6f4ea", "--sb-muted": "#8fb9a0",
  "--sb-border": "#24432f", "--sb-primary": "#4ade80", "--sb-primary-text": "#052e16",
  "--sb-radius": "10px", "--sb-shadow": "0 6px 20px rgba(0,0,0,.35)",
  "--sb-font-body": "'DM Sans', system-ui, sans-serif", "--sb-font-heading": "'DM Sans', system-ui, sans-serif"
}$j$::jsonb, true, null)
on conflict (name) where is_preset do nothing;
