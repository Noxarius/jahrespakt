-- Restart (Phase 3a). A restart can lower or raise the goal. The goal that
-- applied before and after is stored on the restart, so past periods keep
-- being judged by the goal of their time (lowering 3x -> 2x must not turn
-- an old "2 of 3" week into a reached one).

alter table public.restarts
  add column previous_target integer check (previous_target between 1 and 31),
  add column new_target integer check (new_target between 1 and 31);

grant insert (previous_target, new_target) on table public.restarts to authenticated;

-- Logs the restart and sets the new goal in one transaction. Runs as the
-- caller (security invoker): RLS limits it to the user's own resolutions.
create function public.restart_resolution(
  p_resolution_id uuid,
  p_new_target integer
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_cadence text;
  v_kind text;
  v_target integer;
begin
  select cadence, kind, target_per_period into v_cadence, v_kind, v_target
  from public.resolutions
  where id = p_resolution_id and status = 'active'
  for update;

  if not found then
    raise exception 'resolution not found' using errcode = 'P0002';
  end if;
  if v_kind <> 'habit' then
    raise exception 'only habits can be restarted' using errcode = '22023';
  end if;
  if p_new_target is null or p_new_target < 1
     or p_new_target > (case when v_cadence = 'weekly' then 7 else 31 end) then
    raise exception 'invalid target' using errcode = '22023';
  end if;

  insert into public.restarts (resolution_id, user_id, previous_target, new_target)
  values (p_resolution_id, (select auth.uid()), v_target, p_new_target);

  update public.resolutions
  set target_per_period = p_new_target
  where id = p_resolution_id;

  return p_new_target;
end;
$$;

revoke execute on function public.restart_resolution(uuid, integer) from public, anon;
grant execute on function public.restart_resolution(uuid, integer) to authenticated;
