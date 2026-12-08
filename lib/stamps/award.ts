import "server-only";

import { overallAltitude } from "@/lib/checkins/altitude";
import { getPeakAltitude, raisePeak } from "@/lib/checkins/peak-sync";
import type { RestRow } from "@/lib/checkins/rest";
import type { RestartRow } from "@/lib/checkins/restarts";
import { todayZurich } from "@/lib/periods";
import { RESOLUTION_COLUMNS } from "@/lib/resolutions/queries";
import type { Resolution } from "@/lib/resolutions/types";
import { createClient } from "@/lib/supabase/server";

import { earnedStampCodes, type StampCheckin } from "./rules";

export type EarnedStamp = { code: string; earned_at: string; celebrated_at: string | null };

// Gives the user every stamp their data earns and that they do not have
// yet, and raises the stored peak altitude when it was exceeded. Idempotent (unique user + code); stamps are never removed. Runs
// with the user's session, so RLS keeps it to their own rows; user_id
// of a new stamp comes from the column default auth.uid().
export async function awardStamps(userId: string): Promise<string[]> {
  const supabase = await createClient();
  const [resolutions, checkins, restarts, rest, letters, journal, stamps, peak] = await Promise.all([
    supabase.from("resolutions").select(RESOLUTION_COLUMNS).eq("user_id", userId),
    supabase.from("checkins").select("resolution_id, period_start, count, amount_chf, created_at").eq("user_id", userId),
    supabase.from("restarts").select("resolution_id, restarted_at, previous_target, new_target").eq("user_id", userId),
    supabase.from("rest_periods").select("starts_on, ends_on").eq("user_id", userId),
    supabase.from("letters").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("journal_entries").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("stamps").select("code").eq("user_id", userId),
    getPeakAltitude(userId),
  ]);
  const failed = [resolutions, checkins, restarts, rest, letters, journal, stamps].find((r) => r.error);
  if (failed?.error) {
    console.error("award stamps: load failed", failed.error.code, failed.error.message);
    return [];
  }

  const owned = new Set((stamps.data ?? []).map((s) => s.code as string));
  const today = todayZurich();
  const facts = {
    resolutions: (resolutions.data ?? []) as Resolution[],
    checkins: (checkins.data ?? []) as StampCheckin[],
    restarts: (restarts.data ?? []) as RestartRow[],
    rest: (rest.data ?? []) as RestRow[],
  };

  // Keep the peak altitude up to date (it never sinks).
  const active = facts.resolutions.filter((r) => r.status === "active");
  const calculated = overallAltitude(active, facts.checkins, today, facts.restarts, facts.rest);
  const peakAltitude = await raisePeak(userId, calculated, peak);

  const earned = earnedStampCodes(
    { ...facts, hasLetter: (letters.count ?? 0) > 0, journalCount: journal.count ?? 0, peakAltitude },
    today,
  );
  const fresh = earned.filter((code) => !owned.has(code));
  if (fresh.length === 0) return [];

  const { error } = await supabase
    .from("stamps")
    .upsert(
      fresh.map((code) => ({ code })),
      { onConflict: "user_id,code", ignoreDuplicates: true },
    );
  if (error) {
    console.error("award stamps: insert failed", error.code, error.message);
    return [];
  }
  return fresh;
}

export async function getStamps(): Promise<EarnedStamp[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("stamps").select("code, earned_at, celebrated_at").order("earned_at");
  if (error) throw new Error(`Could not load stamps: ${error.message}`);
  return (data ?? []) as EarnedStamp[];
}
