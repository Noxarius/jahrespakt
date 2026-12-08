-- Gipfelbuch (Phase 5). One line per resolution and period, written after
-- a reached stage. Always private, never shared. Removed with the
-- resolution and with the account (cascade).

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  resolution_id uuid not null,
  user_id uuid not null default auth.uid(),
  period_start date not null,
  text text not null,
  created_at timestamptz not null default now(),
  constraint journal_entries_resolution_period_unique unique (resolution_id, period_start),
  constraint journal_entries_text_length check (char_length(btrim(text)) between 1 and 140),
  -- Composite FK: the resolution must belong to the same user.
  constraint journal_entries_resolution_owner_fk foreign key (resolution_id, user_id)
    references public.resolutions (id, user_id) on delete cascade
);

create index journal_entries_user_id_idx on public.journal_entries (user_id);

alter table public.journal_entries enable row level security;

revoke all on table public.journal_entries from anon, authenticated;
grant select, delete on table public.journal_entries to authenticated;
grant insert (resolution_id, period_start, text) on table public.journal_entries to authenticated;
grant update (text) on table public.journal_entries to authenticated;

create policy "Users can read their own journal"
  on public.journal_entries
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can write their own journal"
  on public.journal_entries
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can edit their own journal"
  on public.journal_entries
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own journal"
  on public.journal_entries
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
