-- Check-in functions (Phase 2c). Both run as the calling user
-- (security invoker), so row level security still applies: a user can
-- only find and change check-ins of their own resolutions.

-- Habit check-in: +1 (tap) or -1 (undo) for one period. Atomic, never below 0.
create function public.adjust_checkin(
  p_resolution_id uuid,
  p_period_start date,
  p_delta integer
)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_cadence text;
  v_kind text;
  v_count integer;
begin
  if p_delta not in (-1, 1) then
    raise exception 'delta must be 1 or -1' using errcode = '22023';
  end if;

  select cadence, kind into v_cadence, v_kind
  from public.resolutions
  where id = p_resolution_id and status = 'active';

  if not found then
    raise exception 'resolution not found' using errcode = 'P0002';
  end if;
  if v_kind <> 'habit' then
    raise exception 'resolution is not a habit' using errcode = '22023';
  end if;
  if (v_cadence = 'weekly' and extract(isodow from p_period_start) <> 1)
     or (v_cadence = 'monthly' and extract(day from p_period_start) <> 1) then
    raise exception 'period_start does not match cadence' using errcode = '22023';
  end if;

  insert into public.checkins (resolution_id, user_id, period_start, count)
  values (p_resolution_id, (select auth.uid()), p_period_start, greatest(p_delta, 0))
  on conflict (resolution_id, period_start)
  do update set count = greatest(public.checkins.count + p_delta, 0)
  returning count into v_count;

  return v_count;
end;
$$;

-- Savings: one deposit per month, can be changed (0 clears it).
create function public.set_savings_deposit(
  p_resolution_id uuid,
  p_period_start date,
  p_amount_chf numeric
)
returns numeric
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kind text;
  v_amount numeric;
begin
  if p_amount_chf is null or p_amount_chf < 0 or p_amount_chf > 1000000 then
    raise exception 'invalid amount' using errcode = '22023';
  end if;
  if extract(day from p_period_start) <> 1 then
    raise exception 'period_start must be the first of a month' using errcode = '22023';
  end if;

  select kind into v_kind
  from public.resolutions
  where id = p_resolution_id and status = 'active';

  if not found then
    raise exception 'resolution not found' using errcode = 'P0002';
  end if;
  if v_kind <> 'savings' then
    raise exception 'resolution is not a savings goal' using errcode = '22023';
  end if;

  insert into public.checkins (resolution_id, user_id, period_start, count, amount_chf)
  values (
    p_resolution_id,
    (select auth.uid()),
    p_period_start,
    case when p_amount_chf > 0 then 1 else 0 end,
    round(p_amount_chf, 2)
  )
  on conflict (resolution_id, period_start)
  do update set
    amount_chf = excluded.amount_chf,
    count = excluded.count
  returning amount_chf into v_amount;

  return v_amount;
end;
$$;

revoke execute on function public.adjust_checkin(uuid, date, integer) from public, anon;
revoke execute on function public.set_savings_deposit(uuid, date, numeric) from public, anon;
grant execute on function public.adjust_checkin(uuid, date, integer) to authenticated;
grant execute on function public.set_savings_deposit(uuid, date, numeric) to authenticated;
