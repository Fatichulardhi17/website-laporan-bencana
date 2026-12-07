-- Fix "new row violates row-level security policy" when submitting a report.
-- Run once in Supabase Dashboard > SQL Editor. Safe to run again.

-- 1. Bucket that stores report photos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-images',
  'report-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 2. Storage policies. Files are stored as <user-id>/<timestamp>.<ext>.
drop policy if exists "Report images are readable" on storage.objects;
create policy "Report images are readable"
  on storage.objects for select
  using (bucket_id = 'report-images');

drop policy if exists "Users can upload their own report images" on storage.objects;
create policy "Users can upload their own report images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'report-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can replace their own report images" on storage.objects;
create policy "Users can replace their own report images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'report-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'report-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users can delete their own report images" on storage.objects;
create policy "Users can delete their own report images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'report-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- 3. Tie inserted rows to the signed-in user.
drop policy if exists "Authenticated users can create reports" on reports;
create policy "Users can create their own reports"
  on reports for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can create comments" on comments;
create policy "Users can create their own comments"
  on comments for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Authenticated users can create report updates" on report_updates;
create policy "Users can create their own report updates"
  on report_updates for insert
  to authenticated
  with check (auth.uid() = user_id);

-- 4. Backfill profiles for accounts created before handle_new_user ran.
insert into public.profiles (id, username, full_name)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data->>'username', ''), split_part(u.email, '@', 1)),
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), u.email)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict do nothing;
