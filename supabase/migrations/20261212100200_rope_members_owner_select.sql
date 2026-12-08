-- Fix (Phase 6a): an owner could not remove a member. A DELETE with a WHERE
-- clause only reaches rows the user may SELECT, and members could only read
-- their own row. The owner may now also read the member rows of their own
-- rope (rope, user id, role, joined_at – nothing from the profile; names
-- and altitudes still come only from rope_overview()).

drop policy "Users can read their own memberships" on public.rope_members;

create policy "Users read their memberships, owners their rope's members"
  on public.rope_members for select to authenticated
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.ropes r
      where r.id = rope_id and r.owner_id = (select auth.uid())
    )
  );
