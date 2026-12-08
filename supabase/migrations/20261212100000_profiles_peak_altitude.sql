-- Höhen-Fix (Phase 6a). The expedition altitude never sinks, not even when
-- a new resolution is added or a goal changes. The highest altitude
-- reached so far is kept here; the app shows max(calculated, peak).
-- Written by the server only (service role, only ever upwards): no grant
-- for users, so nobody can raise their own altitude for the rope.

alter table public.profiles
  add column peak_altitude integer not null default 0,
  add constraint profiles_peak_altitude_range check (peak_altitude between 0 and 2027);
