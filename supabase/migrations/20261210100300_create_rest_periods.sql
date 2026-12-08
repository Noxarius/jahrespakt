-- Rasttage (Phase 4 · Kompass). Holidays, illness or other breaks. A period
-- that lies completely in rest days counts neither as reached nor as a
-- pause, and not for the altitude. The reason is private: never shared.
-- Deleted with the account (cascade via profiles).

create table public.rest_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  reason text not null default 'anderes',
  created_at timestamptz not null default now(),
  constraint rest_periods_order check (ends_on >= starts_on),
  constraint rest_periods_max_length check (ends_on - starts_on < 366),
  constraint rest_periods_reason_valid check (reason in ('ferien', 'krank', 'anderes'))
);

create index rest_periods_user_id_idx on public.rest_periods (user_id);

alter table public.rest_periods enable row level security;

revoke all on table public.rest_periods from anon, authenticated;
grant select, delete on table public.rest_periods to authenticated;
grant insert (starts_on, ends_on, reason) on table public.rest_periods to authenticated;

create policy "Users can read their own rest periods"
  on public.rest_periods
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own rest periods"
  on public.rest_periods
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own rest periods"
  on public.rest_periods
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
