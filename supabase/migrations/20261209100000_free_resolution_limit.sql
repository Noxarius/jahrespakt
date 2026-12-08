-- Free limit (Phase 3b): without premium at most 3 active resolutions.
-- The server action checks this too, but only the database also blocks
-- direct API calls (the anon key is public). Archived resolutions do not
-- count. An advisory lock per user makes parallel requests wait for each
-- other, so two inserts at once cannot both slip through.

create function public.enforce_free_resolution_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_premium boolean;
  v_active integer;
begin
  if new.status <> 'active' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'active' then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('resolution_limit:' || new.user_id::text, 0));

  select p.is_premium and (p.premium_until is null or p.premium_until > now())
  into v_premium
  from public.profiles p
  where p.id = new.user_id;

  if coalesce(v_premium, false) then
    return new;
  end if;

  select count(*) into v_active
  from public.resolutions r
  where r.user_id = new.user_id
    and r.status = 'active'
    and r.id <> new.id;

  if v_active >= 3 then
    raise exception 'free_limit_reached'
      using errcode = 'P0001', hint = 'At most 3 active resolutions without premium.';
  end if;

  return new;
end;
$$;

create trigger resolutions_free_limit
  before insert or update of status on public.resolutions
  for each row
  execute function public.enforce_free_resolution_limit();
