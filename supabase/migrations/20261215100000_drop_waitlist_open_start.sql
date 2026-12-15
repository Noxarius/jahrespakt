-- Open start: everyone can sign up right away, so the waitlist goes away
-- (its rows were test data only). Each resolution now has its own start
-- date: 01.01.2027 (still the default), today or a day up to 31.12.2027.
-- The app checks "not in the past" against today in Europe/Zurich; the
-- database only enforces the upper bound, so editing other fields of an
-- older resolution keeps working.

drop table if exists public.waitlist;

alter table public.resolutions
  add constraint resolutions_start_date_until_2027 check (start_date <= date '2027-12-31');
