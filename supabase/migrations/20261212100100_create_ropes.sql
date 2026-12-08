-- Seilschaft (Phase 6a): small private groups that see each other's
-- altitude and the resolutions each member chose to share.
--
-- Security model: RLS protects rows, not columns. So there is NO policy that
-- lets a member select resolutions, check-ins or profiles of someone else.
-- Everything shared comes from rope_overview(), a security definer function
-- that checks the membership and returns only: display name, altitude and,
-- for shared resolutions, the title and the status of the current period.
-- Never amounts, the why, the plan, the Gipfelbuch, the letter or rest reasons.
-- E-mail addresses are never part of it.

-- ---------- profiles: display name (required to found or join a rope) ----------
alter table public.profiles drop constraint profiles_display_name_length;
alter table public.profiles add constraint profiles_display_name_length
  check (display_name is null or char_length(display_name) between 1 and 30);

-- ---------- resolutions: opt-in sharing per resolution ----------
alter table public.resolutions add column is_shared boolean not null default false;
grant update (is_shared) on table public.resolutions to authenticated;

-- ---------- tables ----------
create table public.ropes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint ropes_name_length check (char_length(btrim(name)) between 1 and 40 and char_length(name) <= 40)
);
create index ropes_owner_id_idx on public.ropes (owner_id);

create table public.rope_members (
  rope_id uuid not null references public.ropes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  constraint rope_members_pkey primary key (rope_id, user_id),
  constraint rope_members_role check (role in ('owner', 'member'))
);
create index rope_members_user_id_idx on public.rope_members (user_id);
create unique index rope_members_one_owner on public.rope_members (rope_id) where role = 'owner';

-- The invite token itself is never stored, only its SHA-256 (hex).
create table public.rope_invites (
  id uuid primary key default gen_random_uuid(),
  rope_id uuid not null references public.ropes (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null default now() + interval '7 days',
  created_by uuid not null references public.profiles (id) on delete cascade,
  used_at timestamptz,
  created_at timestamptz not null default now(),
  constraint rope_invites_token_hash check (token_hash ~ '^[0-9a-f]{64}$')
);
create index rope_invites_rope_id_idx on public.rope_invites (rope_id);
create index rope_invites_created_by_idx on public.rope_invites (created_by);

alter table public.ropes enable row level security;
alter table public.rope_members enable row level security;
alter table public.rope_invites enable row level security;

-- ---------- helpers ----------
create function public.is_rope_member(p_rope_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.rope_members m
    where m.rope_id = p_rope_id and m.user_id = (select auth.uid())
  );
$$;
revoke execute on function public.is_rope_member(uuid) from public, anon;
grant execute on function public.is_rope_member(uuid) to authenticated;

-- Members allowed in a rope: 2, or 6 if the owner has Premium (Phase 7).
create function public.rope_member_limit(p_rope_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when coalesce(p.is_premium and (p.premium_until is null or p.premium_until > now()), false) then 6
    else 2
  end
  from public.ropes r
  join public.profiles p on p.id = r.owner_id
  where r.id = p_rope_id;
$$;
revoke execute on function public.rope_member_limit(uuid) from public, anon, authenticated;

-- Sets the caller's display name (1–30 characters, no e-mail address).
create function public.set_rope_display_name(p_display_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_display_name, ''));
begin
  if char_length(v_name) not between 1 and 30 or position('@' in v_name) > 0 then
    raise exception 'invalid_display_name' using errcode = '22023';
  end if;
  update public.profiles set display_name = v_name where id = (select auth.uid());
end;
$$;
revoke execute on function public.set_rope_display_name(text) from public, anon, authenticated;

-- ---------- member limit, enforced by the database ----------
create function public.enforce_rope_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  members integer;
begin
  -- Lock the rope so parallel joins cannot both take the last place.
  perform 1 from public.ropes where id = new.rope_id for update;
  select count(*) into members from public.rope_members where rope_id = new.rope_id;
  if members >= public.rope_member_limit(new.rope_id) then
    raise exception 'rope_full';
  end if;
  return new;
end;
$$;
revoke execute on function public.enforce_rope_member_limit() from public, anon, authenticated;

create trigger rope_members_limit
  before insert on public.rope_members
  for each row execute function public.enforce_rope_member_limit();

-- ---------- privileges and policies ----------
-- Founding, inviting and joining only through the functions below.
revoke all on table public.ropes from anon, authenticated;
grant select, delete on table public.ropes to authenticated;

create policy "Members can read their ropes"
  on public.ropes for select to authenticated
  using (public.is_rope_member(id));

create policy "Owners can dissolve their ropes"
  on public.ropes for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Only your own memberships are readable; who else is in the rope comes
-- from rope_overview().
revoke all on table public.rope_members from anon, authenticated;
grant select, delete on table public.rope_members to authenticated;

create policy "Users can read their own memberships"
  on public.rope_members for select to authenticated
  using ((select auth.uid()) = user_id);

-- Leave a rope yourself, or remove a member as the owner. The owner row
-- only goes away when the rope is dissolved.
create policy "Members can leave, owners can remove members"
  on public.rope_members for delete to authenticated
  using (
    role = 'member'
    and (
      (select auth.uid()) = user_id
      or exists (
        select 1 from public.ropes r
        where r.id = rope_id and r.owner_id = (select auth.uid())
      )
    )
  );

-- Invites: the creator sees them (for the export), never the hash.
revoke all on table public.rope_invites from anon, authenticated;
grant select (id, rope_id, expires_at, created_by, used_at, created_at) on table public.rope_invites to authenticated;

create policy "Creators can read their invites"
  on public.rope_invites for select to authenticated
  using ((select auth.uid()) = created_by);

-- ---------- functions for the flows ----------
create function public.create_rope(p_name text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  v_name text := btrim(coalesce(p_name, ''));
  v_rope uuid;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  if char_length(v_name) not between 1 and 40 then
    raise exception 'invalid_rope_name' using errcode = '22023';
  end if;
  perform public.set_rope_display_name(p_display_name);
  insert into public.ropes (name, owner_id) values (v_name, uid) returning id into v_rope;
  insert into public.rope_members (rope_id, user_id, role) values (v_rope, uid, 'owner');
  return v_rope;
end;
$$;
revoke execute on function public.create_rope(text, text) from public, anon;
grant execute on function public.create_rope(text, text) to authenticated;

-- Returns the plain token once; only its hash is stored. Owner only.
create function public.create_rope_invite(p_rope_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  v_token text;
  members integer;
begin
  if not exists (select 1 from public.ropes where id = p_rope_id and owner_id = uid) then
    raise exception 'not_rope_owner' using errcode = '42501';
  end if;
  select count(*) into members from public.rope_members where rope_id = p_rope_id;
  if members >= public.rope_member_limit(p_rope_id) then
    raise exception 'rope_full';
  end if;
  -- 2 × 122 random bits from the built-in CSPRNG.
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.rope_invites (rope_id, token_hash, created_by)
  values (p_rope_id, encode(sha256(convert_to(v_token, 'UTF8')), 'hex'), uid);
  return v_token;
end;
$$;
revoke execute on function public.create_rope_invite(uuid) from public, anon;
grant execute on function public.create_rope_invite(uuid) to authenticated;

-- What the join page may show before joining: rope name, who invites, and
-- whether the link still works (ok | member | used | expired | full | invalid).
create function public.rope_invite_preview(p_token text)
returns table (rope_id uuid, rope_name text, inviter text, status text)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  uid uuid := (select auth.uid());
  inv public.rope_invites;
begin
  if uid is null then return; end if;
  select * into inv from public.rope_invites
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  if not found then
    return query select null::uuid, null::text, null::text, 'invalid'::text;
    return;
  end if;
  return query
  select r.id, r.name, p.display_name,
    case
      when exists (select 1 from public.rope_members m where m.rope_id = r.id and m.user_id = uid) then 'member'
      when inv.used_at is not null then 'used'
      when inv.expires_at <= now() then 'expired'
      when (select count(*) from public.rope_members m where m.rope_id = r.id) >= public.rope_member_limit(r.id) then 'full'
      else 'ok'
    end
  from public.ropes r
  join public.profiles p on p.id = r.owner_id
  where r.id = inv.rope_id;
end;
$$;
revoke execute on function public.rope_invite_preview(text) from public, anon;
grant execute on function public.rope_invite_preview(text) to authenticated;

-- Joins with a valid, unused invite. Sets the display name in the same step.
create function public.join_rope(p_token text, p_display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  inv public.rope_invites;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '42501'; end if;
  select * into inv from public.rope_invites
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
  for update;
  if not found then raise exception 'invite_invalid'; end if;
  if exists (select 1 from public.rope_members where rope_id = inv.rope_id and user_id = uid) then
    return inv.rope_id;
  end if;
  if inv.used_at is not null then raise exception 'invite_used'; end if;
  if inv.expires_at <= now() then raise exception 'invite_expired'; end if;

  perform public.set_rope_display_name(p_display_name);
  -- The trigger raises rope_full when there is no place left.
  insert into public.rope_members (rope_id, user_id, role) values (inv.rope_id, uid, 'member');
  update public.rope_invites set used_at = now() where id = inv.id;
  return inv.rope_id;
end;
$$;
revoke execute on function public.join_rope(text, text) from public, anon;
grant execute on function public.join_rope(text, text) to authenticated;

-- Status of the current period of a resolution, as the rope sees it:
-- geschafft | unterwegs | pause | rast. Mirrors isPaused() in the app.
-- Internal: only rope_overview() may call it.
create function public.rope_period_status(p_resolution_id uuid, p_today date)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  r public.resolutions;
  cur date;
  prev date;
  done integer;
begin
  select * into r from public.resolutions where id = p_resolution_id;
  if not found or p_today < r.start_date then return 'unterwegs'; end if;

  if r.kind = 'savings' then
    return case
      when (select coalesce(sum(c.amount_chf), 0) from public.checkins c where c.resolution_id = r.id) >= r.savings_target_chf
        then 'geschafft'
      else 'unterwegs'
    end;
  end if;

  cur := case r.cadence when 'weekly' then date_trunc('week', p_today)::date else date_trunc('month', p_today)::date end;
  prev := case r.cadence when 'weekly' then cur - 7 else (cur - interval '1 month')::date end;

  select coalesce(max(c.count), 0) into done from public.checkins c
  where c.resolution_id = r.id and c.period_start = cur;
  if done >= coalesce(r.target_per_period, 1) then return 'geschafft'; end if;

  if exists (
    select 1 from public.rest_periods rp
    where rp.user_id = r.user_id and p_today between rp.starts_on and rp.ends_on
  ) then
    return 'rast';
  end if;

  -- Pause: the last full period was missed (not a rest period) and there
  -- was no fresh start in the current one.
  if prev >= r.start_date
    and not exists (
      select 1 from public.restarts rs
      where rs.resolution_id = r.id and (rs.restarted_at at time zone 'Europe/Zurich')::date >= cur
    )
    and exists (
      select 1 from generate_series(prev::timestamp, (cur - 1)::timestamp, interval '1 day') d
      where not exists (
        select 1 from public.rest_periods rp
        where rp.user_id = r.user_id and d::date between rp.starts_on and rp.ends_on
      )
    )
    and (
      select coalesce(max(c.count), 0) from public.checkins c
      where c.resolution_id = r.id and c.period_start = prev
    ) < coalesce(r.target_per_period, 1)
  then
    return 'pause';
  end if;

  return 'unterwegs';
end;
$$;
revoke execute on function public.rope_period_status(uuid, date) from public, anon, authenticated;

-- Everything a member may see of their rope. Non-members get no rows.
create function public.rope_overview(p_rope_id uuid)
returns table (
  member_id uuid,
  display_name text,
  role text,
  is_me boolean,
  altitude integer,
  shared jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  uid uuid := (select auth.uid());
  today date := (now() at time zone 'Europe/Zurich')::date;
begin
  if uid is null or not exists (
    select 1 from public.rope_members m where m.rope_id = p_rope_id and m.user_id = uid
  ) then
    return;
  end if;

  return query
  select
    m.user_id,
    p.display_name,
    m.role,
    m.user_id = uid,
    p.peak_altitude,
    coalesce((
      select jsonb_agg(
        jsonb_build_object('title', r.title, 'status', public.rope_period_status(r.id, today))
        order by r.created_at
      )
      from public.resolutions r
      where r.user_id = m.user_id and r.is_shared and r.status = 'active'
    ), '[]'::jsonb)
  from public.rope_members m
  join public.profiles p on p.id = m.user_id
  where m.rope_id = p_rope_id
  order by m.role = 'owner' desc, m.joined_at;
end;
$$;
revoke execute on function public.rope_overview(uuid) from public, anon;
grant execute on function public.rope_overview(uuid) to authenticated;
