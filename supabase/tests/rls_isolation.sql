-- RLS isolation check (Phase 2a, extended in 2c, 3a, 3b, 4 and 5). Run in the Supabase SQL Editor.
-- Creates two temporary test users, writes data as user A and checks that
-- user B and anonymous visitors cannot read or change it.
-- Everything runs in one transaction and is rolled back: nothing is kept.
-- Success: the final select returns "RLS-Test bestanden".
-- Failure: an error "RLS FAIL: ..." names the broken check.

begin;

insert into auth.users (id, email, aud, role)
values
  ('00000000-0000-4000-a000-00000000000a', 'rls-test-a@example.invalid', 'authenticated', 'authenticated'),
  ('00000000-0000-4000-a000-00000000000b', 'rls-test-b@example.invalid', 'authenticated', 'authenticated');

do $$
declare
  user_a constant uuid := '00000000-0000-4000-a000-00000000000a';
  user_b constant uuid := '00000000-0000-4000-a000-00000000000b';
  res_a uuid;
  n integer;
begin
  -- Trigger created both profiles.
  select count(*) into n from public.profiles where id in (user_a, user_b);
  if n <> 2 then raise exception 'RLS FAIL: signup trigger created % profiles, expected 2', n; end if;

  -- ---------- act as user A ----------
  perform set_config('request.jwt.claims', json_build_object('sub', user_a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.resolutions (title, category, kind, cadence, target_per_period)
  values ('Test A: 2x pro Woche joggen', 'sport', 'habit', 'weekly', 2)
  returning id into res_a;
  insert into public.checkins (resolution_id, period_start, count) values (res_a, date '2027-01-04', 1);
  insert into public.restarts (resolution_id) values (res_a);

  select count(*) into n from public.resolutions;
  if n <> 1 then raise exception 'RLS FAIL: user A sees % resolutions, expected 1', n; end if;

  -- A can restart their own resolution: goal 2 -> 1, logged with both goals.
  perform public.restart_resolution(res_a, 1);
  select count(*) into n from public.restarts where resolution_id = res_a and previous_target = 2 and new_target = 1;
  if n <> 1 then raise exception 'RLS FAIL: restart by A was not logged'; end if;
  select target_per_period into n from public.resolutions where id = res_a;
  if n <> 1 then raise exception 'RLS FAIL: restart did not set the new goal'; end if;

  -- Free limit (Phase 3b): A may have 3 active resolutions, not a 4th.
  insert into public.resolutions (title, category, kind, cadence, target_per_period)
  values ('Test A: Limit 2', 'andere', 'habit', 'weekly', 1),
         ('Test A: Limit 3', 'andere', 'habit', 'weekly', 1);
  begin
    insert into public.resolutions (title, category, kind, cadence, target_per_period)
    values ('Test A: Limit 4', 'andere', 'habit', 'weekly', 1);
    raise exception 'RLS FAIL: free limit allowed a 4th active resolution';
  -- Our own FAIL is also a raise_exception: only swallow the limit error.
  exception when raise_exception then
    if sqlerrm <> 'free_limit_reached' then raise; end if;
  end;
  -- Archived ones do not count, but restoring one must not exceed the limit.
  update public.resolutions set status = 'archived' where title = 'Test A: Limit 3';
  insert into public.resolutions (title, category, kind, cadence, target_per_period)
  values ('Test A: Limit 3b', 'andere', 'habit', 'weekly', 1);
  begin
    update public.resolutions set status = 'active' where title = 'Test A: Limit 3';
    raise exception 'RLS FAIL: restoring exceeded the free limit';
  -- Our own FAIL is also a raise_exception: only swallow the limit error.
  exception when raise_exception then
    if sqlerrm <> 'free_limit_reached' then raise; end if;
  end;

  -- Letter (Phase 4): A writes it once after the first resolution, then it is sealed.
  insert into public.letters (body) values ('Liebes Dezember-Ich');
  select count(*) into n from public.letters where user_id = user_a and unlock_at = date '2027-12-31';
  if n <> 1 then raise exception 'RLS FAIL: letter by A was not stored with unlock date'; end if;
  begin
    update public.letters set body = 'changed' where user_id = user_a;
    raise exception 'RLS FAIL: user A could change the sealed letter';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.letters (body) values ('Zweiter Brief');
    raise exception 'RLS FAIL: user A could write a second letter';
  exception when unique_violation then null;
  end;
  begin
    insert into public.letters (body, unlock_at) values ('Früher öffnen', date '2027-01-01');
    raise exception 'RLS FAIL: user A could choose the unlock date';
  exception when insufficient_privilege then null;
  end;

  -- Rest days (Phase 4): valid ranges and reasons only.
  insert into public.rest_periods (starts_on, ends_on, reason) values (date '2027-07-05', date '2027-07-18', 'ferien');
  select count(*) into n from public.rest_periods where user_id = user_a;
  if n <> 1 then raise exception 'RLS FAIL: rest period by A was not stored'; end if;
  begin
    insert into public.rest_periods (starts_on, ends_on, reason) values (date '2027-07-18', date '2027-07-05', 'ferien');
    raise exception 'RLS FAIL: rest period ending before its start was accepted';
  exception when check_violation then null;
  end;
  begin
    insert into public.rest_periods (starts_on, ends_on, reason) values (date '2027-07-05', date '2027-07-06', 'party');
    raise exception 'RLS FAIL: unknown rest reason was accepted';
  exception when check_violation then null;
  end;

  -- Stamps (Phase 5): once earned, never removed; only celebrated_at may change.
  insert into public.stamps (code) values ('pact');
  select count(*) into n from public.stamps where user_id = user_a and code = 'pact';
  if n <> 1 then raise exception 'RLS FAIL: stamp for A was not stored'; end if;
  insert into public.stamps (code) values ('pact') on conflict (user_id, code) do nothing;
  select count(*) into n from public.stamps where user_id = user_a;
  if n <> 1 then raise exception 'RLS FAIL: the same stamp was stored twice'; end if;
  update public.stamps set celebrated_at = now() where code = 'pact';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'RLS FAIL: A could not mark the stamp as celebrated'; end if;
  begin
    delete from public.stamps where user_id = user_a;
    raise exception 'RLS FAIL: user A could delete a stamp';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.stamps set code = 'hut-2027' where user_id = user_a;
    raise exception 'RLS FAIL: user A could change a stamp code';
  exception when insufficient_privilege then null;
  end;

  -- Gipfelbuch (Phase 5): one line per resolution and period.
  insert into public.journal_entries (resolution_id, period_start, text) values (res_a, date '2027-01-04', 'Zäh, aber geschafft');
  begin
    insert into public.journal_entries (resolution_id, period_start, text) values (res_a, date '2027-01-04', 'Doppelt');
    raise exception 'RLS FAIL: two journal lines for the same period';
  exception when unique_violation then null;
  end;
  update public.journal_entries set text = 'Zäh, aber oben' where resolution_id = res_a;
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'RLS FAIL: A could not edit the journal line'; end if;

  -- A must not be able to grant themselves premium.
  begin
    update public.profiles set is_premium = true where id = user_a;
    raise exception 'RLS FAIL: user A could set is_premium';
  exception when insufficient_privilege then null;
  end;

  -- ---------- act as user B ----------
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', user_b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.profiles;
  if n <> 1 then raise exception 'RLS FAIL: user B sees % profiles, expected 1 (own)', n; end if;
  select count(*) into n from public.resolutions;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s resolutions', n; end if;
  select count(*) into n from public.checkins;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s checkins', n; end if;
  select count(*) into n from public.restarts;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s restarts', n; end if;
  select count(*) into n from public.letters;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s letters', n; end if;

  select count(*) into n from public.rest_periods;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s rest periods', n; end if;
  delete from public.rest_periods;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B deleted A''s rest periods'; end if;
  begin
    insert into public.rest_periods (user_id, starts_on, ends_on) values (user_a, date '2027-08-01', date '2027-08-02');
    raise exception 'RLS FAIL: user B inserted a rest period as user A';
  exception when insufficient_privilege then null;
  end;

  select count(*) into n from public.stamps;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s stamps', n; end if;
  update public.stamps set celebrated_at = null;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B changed A''s stamps'; end if;
  begin
    insert into public.stamps (user_id, code) values (user_a, 'hut-169');
    raise exception 'RLS FAIL: user B gave A a stamp';
  exception when insufficient_privilege then null;
  end;

  select count(*) into n from public.journal_entries;
  if n <> 0 then raise exception 'RLS FAIL: user B sees % of A''s journal lines', n; end if;
  update public.journal_entries set text = 'hacked';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B edited A''s journal'; end if;
  delete from public.journal_entries;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B deleted A''s journal'; end if;
  begin
    insert into public.journal_entries (resolution_id, period_start, text) values (res_a, date '2027-01-11', 'fremd');
    raise exception 'RLS FAIL: user B wrote into A''s journal';
  exception when foreign_key_violation then null;
  end;

  -- B has no resolution yet: no letter before the first pact (Phase 4).
  begin
    insert into public.letters (body) values ('Zu früh');
    raise exception 'RLS FAIL: user B wrote a letter without a resolution';
  exception when insufficient_privilege then null;
  end;
  -- Nobody can delete a letter directly (only the account cascade can).
  begin
    delete from public.letters;
    raise exception 'RLS FAIL: user B could delete letters';
  exception when insufficient_privilege then null;
  end;

  update public.resolutions set title = 'hacked' where id = res_a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B updated A''s resolution'; end if;

  delete from public.resolutions where id = res_a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'RLS FAIL: user B deleted A''s resolution'; end if;

  -- B must not attach a checkin to A's resolution (as A or as B).
  begin
    insert into public.checkins (resolution_id, user_id, period_start) values (res_a, user_a, date '2027-01-11');
    raise exception 'RLS FAIL: user B inserted a checkin as user A';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.checkins (resolution_id, period_start) values (res_a, date '2027-01-11');
    raise exception 'RLS FAIL: user B attached a checkin to A''s resolution';
  exception when foreign_key_violation then null;
  end;

  -- B must not check in on A's resolution via the check-in function (Phase 2c).
  begin
    perform public.adjust_checkin(res_a, date '2027-01-04', 1);
    raise exception 'RLS FAIL: user B checked in on A''s resolution';
  exception when no_data_found then null;
  end;

  -- B must not restart A's resolution (Phase 3a).
  begin
    perform public.restart_resolution(res_a, 1);
    raise exception 'RLS FAIL: user B restarted A''s resolution';
  exception when no_data_found then null;
  end;

  -- ---------- anonymous visitor ----------
  reset role;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  set local role anon;

  begin
    select count(*) into n from public.resolutions;
    raise exception 'RLS FAIL: anon can read resolutions';
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.letters;
    raise exception 'RLS FAIL: anon can read letters';
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.rest_periods;
    raise exception 'RLS FAIL: anon can read rest periods';
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.stamps;
    raise exception 'RLS FAIL: anon can read stamps';
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.journal_entries;
    raise exception 'RLS FAIL: anon can read the journal';
  exception when insufficient_privilege then null;
  end;

  reset role;

  -- A's data is untouched.
  select count(*) into n from public.resolutions where id = res_a and title like 'Test A:%';
  if n <> 1 then raise exception 'RLS FAIL: A''s resolution was changed'; end if;
  select count(*) into n from public.rest_periods where user_id = user_a;
  if n <> 1 then raise exception 'RLS FAIL: A''s rest period was removed'; end if;
  select count(*) into n from public.letters where user_id = user_a and body = 'Liebes Dezember-Ich';
  if n <> 1 then raise exception 'RLS FAIL: A''s letter was changed'; end if;

  -- Account deletion cascades to the new tables (Phase 4).
  delete from auth.users where id = user_a;
  select count(*) into n from public.letters where user_id = user_a;
  if n <> 0 then raise exception 'RLS FAIL: letter survived the account deletion'; end if;
  select count(*) into n from public.rest_periods where user_id = user_a;
  if n <> 0 then raise exception 'RLS FAIL: rest periods survived the account deletion'; end if;
  select count(*) into n from public.stamps where user_id = user_a;
  if n <> 0 then raise exception 'RLS FAIL: stamps survived the account deletion'; end if;
  select count(*) into n from public.journal_entries where user_id = user_a;
  if n <> 0 then raise exception 'RLS FAIL: journal survived the account deletion'; end if;
end;
$$;

select 'RLS-Test bestanden' as result;

rollback;
