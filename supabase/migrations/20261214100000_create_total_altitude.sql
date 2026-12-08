-- Gemeinsame Höhenmeter (Phase 6c): only the sum of all peaks, nothing
-- per person. Callable without login (landing page).
create function public.total_altitude()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(p.peak_altitude), 0)::bigint from public.profiles p;
$$;
revoke execute on function public.total_altitude() from public;
grant execute on function public.total_altitude() to anon, authenticated;
