-- Restarts (Phase 2a). Logs a fresh start for a resolution; never deletes progress.

create table public.restarts (
  id uuid primary key default gen_random_uuid(),
  resolution_id uuid not null,
  user_id uuid not null default auth.uid(),
  restarted_at timestamptz not null default now(),
  -- Composite FK: the resolution must belong to the same user.
  constraint restarts_resolution_owner_fk foreign key (resolution_id, user_id)
    references public.resolutions (id, user_id) on delete cascade
);

create index restarts_resolution_id_idx on public.restarts (resolution_id);
create index restarts_user_id_idx on public.restarts (user_id);

alter table public.restarts enable row level security;

revoke all on table public.restarts from anon, authenticated;
grant select, delete on table public.restarts to authenticated;
grant insert (resolution_id, user_id) on table public.restarts to authenticated;

create policy "Users can read their own restarts"
  on public.restarts
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own restarts"
  on public.restarts
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own restarts"
  on public.restarts
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
