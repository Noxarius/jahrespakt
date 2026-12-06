-- Check-ins (Phase 2a). One row per resolution and period; every check-in
-- increments count by 1. A period is done when count >= target_per_period.

create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  resolution_id uuid not null,
  user_id uuid not null default auth.uid(),
  period_start date not null,
  count integer not null default 0,
  amount_chf numeric(10, 2),
  created_at timestamptz not null default now(),
  constraint checkins_resolution_period_unique unique (resolution_id, period_start),
  -- Composite FK: the resolution must belong to the same user.
  constraint checkins_resolution_owner_fk foreign key (resolution_id, user_id)
    references public.resolutions (id, user_id) on delete cascade,
  constraint checkins_count_range check (count between 0 and 1000),
  constraint checkins_amount_range check (amount_chf >= 0 and amount_chf <= 1000000)
);

create index checkins_user_id_idx on public.checkins (user_id);

alter table public.checkins enable row level security;

revoke all on table public.checkins from anon, authenticated;
grant select, delete on table public.checkins to authenticated;
grant insert (resolution_id, user_id, period_start, count, amount_chf)
  on table public.checkins to authenticated;
grant update (count, amount_chf) on table public.checkins to authenticated;

create policy "Users can read their own checkins"
  on public.checkins
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own checkins"
  on public.checkins
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own checkins"
  on public.checkins
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own checkins"
  on public.checkins
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
