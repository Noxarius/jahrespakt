import { requireUser } from "@/lib/auth";
import { todayZurich } from "@/lib/periods";
import { createClient } from "@/lib/supabase/server";

// "Meine Daten exportieren": everything stored about the user as JSON.
// Reads with the user's own session, so RLS limits it to their rows.
export async function GET() {
  const user = await requireUser();
  const supabase = await createClient();

  const [profile, resolutions, checkins, restarts, letters, restPeriods, stamps, journal] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, is_premium, premium_until, reminder_time, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("resolutions")
      .select("id, title, category, kind, cadence, target_per_period, savings_target_chf, start_date, status, why_text, plan_text, created_at")
      .order("created_at"),
    supabase
      .from("checkins")
      .select("resolution_id, period_start, count, amount_chf, created_at")
      .order("period_start"),
    supabase.from("restarts").select("resolution_id, restarted_at, previous_target, new_target").order("restarted_at"),
    // Your own letter belongs to your data, even while it is sealed in the app.
    supabase.from("letters").select("body, unlock_at, created_at"),
    supabase.from("rest_periods").select("starts_on, ends_on, reason, created_at").order("starts_on"),
    supabase.from("stamps").select("code, earned_at").order("earned_at"),
    supabase.from("journal_entries").select("resolution_id, period_start, text, created_at").order("period_start"),
  ]);

  const failed = [profile, resolutions, checkins, restarts, letters, restPeriods, stamps, journal].find((result) => result.error);
  if (failed?.error) {
    console.error("export failed", failed.error.code, failed.error.message);
    return new Response("Der Export hat nicht geklappt. Versuch es bitte nochmals.", { status: 500 });
  }

  const today = todayZurich();
  const body = {
    export: { app: "Jahrespakt", created_at: new Date().toISOString(), format_version: 1 },
    account: { email: user.email, ...profile.data },
    resolutions: resolutions.data,
    checkins: checkins.data,
    restarts: restarts.data,
    letters: letters.data,
    rest_periods: restPeriods.data,
    stamps: stamps.data,
    journal_entries: journal.data,
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="jahrespakt-export-${today}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
