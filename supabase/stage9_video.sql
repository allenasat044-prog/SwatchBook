-- Swatchbook Stage 9: looping video previews. Run once in Supabase → SQL Editor.
alter table public.templates add column if not exists preview_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('previews', 'previews', true, 20971520, array['video/mp4', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Members read previews" on storage.objects;
create policy "Members read previews" on storage.objects for select to authenticated
  using (bucket_id = 'previews');

drop policy if exists "Members upload own previews" on storage.objects;
create policy "Members upload own previews" on storage.objects for insert to authenticated
  with check (bucket_id = 'previews' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Owners and admins delete previews" on storage.objects;
create policy "Owners and admins delete previews" on storage.objects for delete to authenticated
  using (bucket_id = 'previews'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
