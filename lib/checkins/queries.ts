import "server-only";

import { requireUser } from "@/lib/auth";
import { periodStart, todayZurich } from "@/lib/periods";
import { getActiveResolutions, getResolution } from "@/lib/resolutions/queries";
import type { Resolution } from "@/lib/resolutions/types";
import { createClient } from "@/lib/supabase/server";

import { overallAltitude } from "./altitude";
import { displayedAltitude } from "./peak";
import { getPeakAltitude } from "./peak-sync";
import type { CheckinRow } from "./progress";
import { isPaused, previousPeriodStart, restartMarks, type RestartRow } from "./restarts";
import { isRestPeriod, type RestRow } from "./rest";

export type TodayItem = {
  resolution: Resolution;
  periodStart: string;
  count: number;
  amountChf: number;
  // Savings: everything deposited so far (all months).
  savedTotal: number;
  // Last period missed its goal: the card offers a fresh start.
  paused: boolean;
  // The running period lies completely in rest days.
  resting: boolean;
};

const CHECKIN_COLUMNS = "resolution_id, period_start, count, amount_chf";

async function loadCheckins(resolutionIds: string[], periodStarts?: string[]) {
  if (resolutionIds.length === 0) return [];
  await requireUser();
  const supabase = await createClient();
  let query = supabase.from("checkins").select(CHECKIN_COLUMNS).in("resolution_id", resolutionIds);
  if (periodStarts) query = query.in("period_start", periodStarts);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load checkins: ${error.message}`);
  return (data ?? []) as CheckinRow[];
}

async function loadRestarts(resolutionIds: string[]) {
  if (resolutionIds.length === 0) return [];
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("restarts")
    .select("resolution_id, restarted_at, previous_target, new_target")
    .in("resolution_id", resolutionIds);
  if (error) throw new Error(`Could not load restarts: ${error.message}`);
  return (data ?? []) as RestartRow[];
}

export type RestPeriod = RestRow & { id: string; reason: string };

// The user's rest days (RLS: only their own), oldest first.
export async function getRestPeriods(): Promise<RestPeriod[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rest_periods")
    .select("id, starts_on, ends_on, reason")
    .order("starts_on");
  if (error) throw new Error(`Could not load rest periods: ${error.message}`);
  return (data ?? []) as RestPeriod[];
}

// Active resolutions with the check-ins of their current period.
export async function getTodayItems(): Promise<{ today: string; items: TodayItem[] }> {
  // Read the session first: the date must be computed per request.
  const resolutions = await getActiveResolutions();
  const today = todayZurich();
  const current = (r: Resolution) => periodStart(today, r.kind === "savings" ? "monthly" : r.cadence);
  const ids = resolutions.map((r) => r.id);
  const savingsIds = resolutions.filter((r) => r.kind === "savings").map((r) => r.id);
  const [checkins, restarts, savingsRows, rest] = await Promise.all([
    loadCheckins(ids, [
      periodStart(today, "weekly"),
      periodStart(today, "monthly"),
      previousPeriodStart(today, "weekly"),
      previousPeriodStart(today, "monthly"),
    ]),
    loadRestarts(ids),
    loadCheckins(savingsIds),
    getRestPeriods(),
  ]);

  const items = resolutions.map((resolution) => {
    const p = current(resolution);
    const own = checkins.filter((c) => c.resolution_id === resolution.id);
    const row = own.find((c) => c.period_start === p);
    const counts = new Map(own.map((c) => [c.period_start, c.count]));
    return {
      resolution,
      periodStart: p,
      count: row?.count ?? 0,
      amountChf: Number(row?.amount_chf ?? 0),
      savedTotal: savingsRows
        .filter((c) => c.resolution_id === resolution.id)
        .reduce((sum, c) => sum + Number(c.amount_chf ?? 0), 0),
      paused: isPaused(resolution, counts, restartMarks(resolution, restarts), today, rest),
      resting: resolution.kind === "habit" && isRestPeriod(p, resolution.cadence, rest),
    };
  });
  return { today, items };
}

// Active resolutions with all their check-ins and the shown altitude.
export async function getYearData() {
  const resolutions = await getActiveResolutions();
  const today = todayZurich();
  const ids = resolutions.map((r) => r.id);
  const user = await requireUser();
  const [checkins, restarts, rest, peak] = await Promise.all([
    loadCheckins(ids),
    loadRestarts(ids),
    getRestPeriods(),
    getPeakAltitude(user.id),
  ]);
  // The altitude shown to the user: never below their peak.
  const altitude = displayedAltitude(overallAltitude(resolutions, checkins, today, restarts, rest), peak);
  return { today, resolutions, checkins, restarts, rest, altitude };
}

// One resolution with all its check-ins, for the detail page.
export async function getResolutionHistory(id: string) {
  const resolution = await getResolution(id);
  if (!resolution) return null;
  const today = todayZurich();
  const [checkins, restarts, rest] = await Promise.all([
    loadCheckins([resolution.id]),
    loadRestarts([resolution.id]),
    getRestPeriods(),
  ]);
  return { today, resolution, checkins, restarts, rest };
}
