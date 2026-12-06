-- Swatchbook: Stage 1 schema for Supabase.
-- Run once in Supabase → SQL Editor. CHANGE the invite code below first.

-- 1. Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  key text primary key,
  value text not null
);

-- 2. Team invite code (change this value)
insert into public.app_settings (key, value)
values ('invite_code', 'CHANGE-ME-TEAM-CODE')
on conflict (key) do update set value = excluded.value;

-- 3. Row Level Security
alter table public.profiles enable row level security;
alter table public.app_settings enable row level security;
-- app_settings has no policies on purpose: the API can never read the invite code.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Members can read profiles" on public.profiles;
create policy "Members can read profiles"
  on public.profiles for select to authenticated
  using (true);

drop policy if exists "Admins can change other members" on public.profiles;
create policy "Admins can change other members"
  on public.profiles for update to authenticated
  using (public.is_admin() and id <> auth.uid())
  with check (public.is_admin());

-- 4. Invite-only signup, enforced in the database.
-- Runs after every new auth user. A wrong code raises an error, which rolls the signup back.
-- The very first account becomes the admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected text;
begin
  select value into expected from public.app_settings where key = 'invite_code';

  if expected is null or coalesce(new.raw_user_meta_data ->> 'invite_code', '') <> expected then
    raise exception 'invalid_invite_code';
  end if;

  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email,
    case when exists (select 1 from public.profiles) then 'member' else 'admin' end
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- To change the invite code later:
--   update public.app_settings set value = 'new-code' where key = 'invite_code';
