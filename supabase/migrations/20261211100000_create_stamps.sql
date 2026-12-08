-- Tourenbuch stamps (Phase 5). Awarded by the server after check-ins,
-- restarts, deposits and so on. Once earned, a stamp stays forever: there
-- is no delete right and no update except marking it as celebrated.
-- Private. Deleted with the account (cascade via profiles).

create table public.stamps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  code text not null,
  earned_at timestamptz not null default now(),
  -- Set once the "Neuer Stempel" celebration was shown (on any device).
  celebrated_at timestamptz,
  constraint stamps_user_code_unique unique (user_id, code),
  constraint stamps_code_format check (code ~ '^[a-z0-9-]{2,40}$')
);

create index stamps_user_id_idx on public.stamps (user_id);

alter table public.stamps enable row level security;

revoke all on table public.stamps from anon, authenticated;
grant select on table public.stamps to authenticated;
grant insert (code) on table public.stamps to authenticated;
grant update (celebrated_at) on table public.stamps to authenticated;

create policy "Users can read their own stamps"
  on public.stamps
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can receive their own stamps"
  on public.stamps
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can mark their own stamps as celebrated"
  on public.stamps
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
