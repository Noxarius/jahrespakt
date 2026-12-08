-- Warum-Satz (Phase 4 · Kompass). One optional sentence on why the
-- resolution matters ("Ich will das, weil …"). Private: never shared.

alter table public.resolutions
  add column why_text text,
  add constraint resolutions_why_text_length check (char_length(why_text) between 1 and 140);

grant insert (why_text) on table public.resolutions to authenticated;
grant update (why_text) on table public.resolutions to authenticated;
