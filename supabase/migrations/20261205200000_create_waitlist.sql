-- Waitlist for the landing page (Phase 1).
-- Public may insert; only the service role may read.

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'landing',
  created_at timestamptz not null default now(),
  constraint waitlist_email_unique unique (email),
  constraint waitlist_email_lowercase check (email = lower(email)),
  constraint waitlist_email_length check (char_length(email) between 3 and 254),
  constraint waitlist_source_length check (char_length(source) <= 50)
);

alter table public.waitlist enable row level security;

-- Explicit privileges: anon/authenticated may only insert.
revoke all on table public.waitlist from anon, authenticated;
grant insert (email, source) on table public.waitlist to anon, authenticated;

create policy "Anyone can join the waitlist"
  on public.waitlist
  for insert
  to anon, authenticated
  with check (true);

-- No select/update/delete policies: reading is service role only.
