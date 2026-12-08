-- Wenn-Dann-Plan (Phase 4 · Kompass). When and where the step happens,
-- e.g. "Mo und Do nach der Arbeit". Private: never shared.

alter table public.resolutions
  add column plan_text text,
  add constraint resolutions_plan_text_length check (char_length(plan_text) between 1 and 80);

grant insert (plan_text) on table public.resolutions to authenticated;
grant update (plan_text) on table public.resolutions to authenticated;
