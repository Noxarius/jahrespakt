-- Resolutions (Phase 2a). Each user sees and changes only their own rows.

create table public.resolutions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null,
  category text not null,
  kind text not null,
  cadence text not null,
  target_per_period integer,
  savings_target_chf numeric(10, 2),
  start_date date not null default (now() at time zone 'Europe/Zurich')::date,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  -- Lets checkins/restarts reference (id, user_id) so they cannot point
  -- at another user's resolution.
  constraint resolutions_id_user_unique unique (id, user_id),
  constraint resolutions_title_length check (char_length(btrim(title)) between 1 and 80),
  constraint resolutions_category_valid check (
    category in ('sport', 'gesundheit', 'geld', 'lernen', 'digital', 'sozial', 'andere')
  ),
  constraint resolutions_kind_valid check (kind in ('habit', 'savings')),
  constraint resolutions_cadence_valid check (cadence in ('weekly', 'monthly')),
  constraint resolutions_status_valid check (status in ('active', 'archived')),
  constraint resolutions_target_range check (target_per_period between 1 and 31),
  constraint resolutions_savings_range check (savings_target_chf > 0 and savings_target_chf <= 1000000),
  -- habit needs a target per period, savings needs a CHF goal.
  constraint resolutions_kind_fields check (
    (kind = 'habit' and target_per_period is not null and savings_target_chf is null)
    or (kind = 'savings' and savings_target_chf is not null)
  )
);

create index resolutions_user_id_idx on public.resolutions (user_id);

alter table public.resolutions enable row level security;

revoke all on table public.resolutions from anon, authenticated;
grant select, delete on table public.resolutions to authenticated;
grant insert (
  user_id, title, category, kind, cadence, target_per_period,
  savings_target_chf, start_date, status
) on table public.resolutions to authenticated;
grant update (
  title, category, kind, cadence, target_per_period,
  savings_target_chf, start_date, status
) on table public.resolutions to authenticated;

create policy "Users can read their own resolutions"
  on public.resolutions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own resolutions"
  on public.resolutions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own resolutions"
  on public.resolutions
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own resolutions"
  on public.resolutions
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
