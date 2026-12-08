-- Brief an dein Dezember-Ich (Phase 4 · Kompass). One letter per user,
-- written after the first resolution, sealed until 31.12.2027: it can be
-- read back (the app only shows it from unlock_at on) but never changed.
-- Private: never shared. Deleted with the account (cascade via profiles).

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null,
  unlock_at date not null default date '2027-12-31',
  created_at timestamptz not null default now(),
  constraint letters_one_per_user unique (user_id),
  constraint letters_body_length check (char_length(btrim(body)) between 1 and 2000),
  constraint letters_unlock_fixed check (unlock_at = date '2027-12-31')
);

alter table public.letters enable row level security;

-- Insert the text only: user_id and unlock_at come from the defaults.
-- No update and no delete: a sealed letter stays as written.
revoke all on table public.letters from anon, authenticated;
grant select on table public.letters to authenticated;
grant insert (body) on table public.letters to authenticated;

create policy "Users can read their own letter"
  on public.letters
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Writable after the first pact: the user needs at least one resolution.
create policy "Users can write their letter after their first resolution"
  on public.letters
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.resolutions r where r.user_id = (select auth.uid()))
  );
