-- Resolutions created before New Year start on 01.01.2027 (Phase 2b).
-- Later ones start on the day they are created (Europe/Zurich).

alter table public.resolutions
  alter column start_date
  set default greatest((now() at time zone 'Europe/Zurich')::date, date '2027-01-01');

-- Existing rows created before 2027 (test data) follow the same rule.
update public.resolutions
set start_date = date '2027-01-01'
where start_date < date '2027-01-01';
