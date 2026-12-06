-- Profiles (Phase 2a). One row per auth user, created by trigger on signup.
-- Users may read their own profile and change only harmless fields.
-- Premium and Stripe fields are written by the service role (Stripe webhook).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  is_premium boolean not null default false,
  premium_until timestamptz,
  stripe_customer_id text unique,
  reminder_time time,
  created_at timestamptz not null default now(),
  constraint profiles_display_name_length check (char_length(display_name) <= 50)
);

alter table public.profiles enable row level security;

-- Explicit privileges: no anon access; authenticated may read and update
-- only the user-editable columns. Inserts come from the trigger, deletes
-- cascade from auth.users.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, reminder_time) on table public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile for every new auth user.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill users who signed up before this migration.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;
