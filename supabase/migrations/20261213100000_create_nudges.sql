-- "Zupf am Seil" (Phase 6b): a short, pre-written encouragement from one
-- rope member to another. No free text: only fixed message codes.
-- At most one nudge per day from A to B (unique constraint).
-- Readable by the recipient and by the sender (own nudges). The sender's
-- name comes from my_nudges(), profiles stay private.

create table public.nudges (
  id uuid primary key default gen_random_uuid(),
  rope_id uuid not null references public.ropes (id) on delete cascade,
  from_user uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  message_code text not null,
  sent_on date not null default ((now() at time zone 'Europe/Zurich')::date),
  created_at timestamptz not null default now(),
  seen_at timestamptz,
  constraint nudges_message_code check (message_code in ('mit-dir', 'stark', 'kleine-schritte', 'neustart')),
  constraint nudges_not_self check (from_user <> to_user),
  constraint nudges_once_per_day unique (from_user, to_user, sent_on)
);
create index nudges_to_user_idx on public.nudges (to_user, seen_at);
create index nudges_rope_id_idx on public.nudges (rope_id);

alter table public.nudges enable row level security;

-- True if the caller AND p_user are both members of the rope. Answers only
-- for the caller's own ropes, so nobody can probe other memberships.
create function public.rope_has_member(p_rope_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.rope_members m
    where m.rope_id = p_rope_id and m.user_id = (select auth.uid())
  ) and exists (
    select 1 from public.rope_members m
    where m.rope_id = p_rope_id and m.user_id = p_user_id
  );
$$;
revoke execute on function public.rope_has_member(uuid, uuid) from public, anon;
grant execute on function public.rope_has_member(uuid, uuid) to authenticated;

revoke all on table public.nudges from anon, authenticated;
grant select on table public.nudges to authenticated;
grant insert (rope_id, to_user, message_code) on table public.nudges to authenticated;
grant update (seen_at) on table public.nudges to authenticated;

create policy "Members can nudge members of the same rope"
  on public.nudges for insert to authenticated
  with check (
    (select auth.uid()) = from_user
    and public.rope_has_member(rope_id, to_user)
  );

create policy "Recipients and senders can read their nudges"
  on public.nudges for select to authenticated
  using ((select auth.uid()) in (from_user, to_user));

create policy "Recipients can mark nudges as seen"
  on public.nudges for update to authenticated
  using ((select auth.uid()) = to_user)
  with check ((select auth.uid()) = to_user);

-- Unseen nudges for the caller, with the sender's display name – only
-- while sender and recipient still share the rope.
create function public.my_nudges()
returns table (id uuid, message_code text, from_name text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  return query
  select n.id, n.message_code, p.display_name, n.created_at
  from public.nudges n
  join public.profiles p on p.id = n.from_user
  where n.to_user = (select auth.uid())
    and n.seen_at is null
    and exists (select 1 from public.rope_members m where m.rope_id = n.rope_id and m.user_id = n.from_user)
    and exists (select 1 from public.rope_members m where m.rope_id = n.rope_id and m.user_id = n.to_user)
  order by n.created_at desc
  limit 5;
end;
$$;
revoke execute on function public.my_nudges() from public, anon;
grant execute on function public.my_nudges() to authenticated;
