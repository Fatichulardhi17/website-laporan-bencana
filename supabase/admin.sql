-- Staff access for processing reports.
-- Run after schema.sql and fix-rls.sql. Safe to run again.

-- Changes the status and writes the history row in one transaction.
-- Callable only by authenticated accounts with role admin or responder.
create or replace function public.process_report(
  p_report_id uuid,
  p_status text,
  p_comment text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Sesi tidak valid. Masuk kembali.';
  end if;

  if not exists (
    select 1
    from public.profiles
    where id = v_user_id
      and role in ('admin', 'responder')
  ) then
    raise exception 'Hanya admin atau responder yang dapat memproses laporan.';
  end if;

  if p_status not in ('pending', 'verified', 'in_progress', 'resolved', 'rejected') then
    raise exception 'Status laporan tidak dikenal.';
  end if;

  update public.reports
  set status = p_status
  where id = p_report_id;

  if not found then
    raise exception 'Laporan tidak ditemukan.';
  end if;

  insert into public.report_updates (report_id, user_id, status, comment)
  values (p_report_id, v_user_id, p_status, nullif(btrim(p_comment), ''));
end;
$$;

revoke all on function public.process_report(uuid, text, text) from public;
grant execute on function public.process_report(uuid, text, text) to authenticated, service_role;

-- Roles must not be editable from the browser, otherwise any user could
-- promote themselves to admin. Role changes stay in the SQL Editor or a
-- service role key.
revoke update on table public.profiles from authenticated, anon;
grant update (username, full_name, phone) on table public.profiles to authenticated;
