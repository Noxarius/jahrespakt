import { requireUser } from "@/lib/auth";
import { todayZurich } from "@/lib/periods";
import { createClient } from "@/lib/supabase/server";

// "Meine Daten exportieren": everything stored about the user as JSON.
// Reads with the user's own session, so RLS limits it to their rows.
export async function GET() {
  const user = await requireUser();
  const supabase = await createClient();

  const [profile, resolutions, checkins, restarts, letters, restPeriods, stamps, journal, ropes, memberships, invites, nudges] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, is_premium, premium_until, reminder_time, peak_altitude, created_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("resolutions")
      .select("id, title, category, kind, cadence, target_per_period, savings_target_chf, start_date, status, why_text, plan_text, is_shared, created_at")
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
    supabase.from("ropes").select("id, name, owner_id, created_at").order("created_at"),
    // Only your own memberships (owners may read their members' rows too).
    supabase.from("rope_members").select("rope_id, role, joined_at").eq("user_id", user.id).order("joined_at"),
    // Invites you created – never the token or its hash.
    supabase.from("rope_invites").select("rope_id, expires_at, used_at, created_at").order("created_at"),
    supabase.from("nudges").select("rope_id, from_user, message_code, created_at, seen_at").order("created_at"),
  ]);

  const failed = [profile, resolutions, checkins, restarts, letters, restPeriods, stamps, journal, ropes, memberships, invites, nudges].find(
    (result) => result.error,
  );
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
    // Your ropes: names only; other members' data is theirs, not yours.
    ropes: (ropes.data ?? []).map((r) => ({ id: r.id, name: r.name, owned_by_you: r.owner_id === user.id, created_at: r.created_at })),
    rope_memberships: memberships.data,
    rope_invites: invites.data,
    // Zupfer you sent and received – without the other person's id.
    nudges: (nudges.data ?? []).map((n) => ({
      direction: n.from_user === user.id ? "gesendet" : "erhalten",
      rope_id: n.rope_id,
      message_code: n.message_code,
      created_at: n.created_at,
      seen_at: n.seen_at,
    })),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="jahrespakt-export-${today}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
