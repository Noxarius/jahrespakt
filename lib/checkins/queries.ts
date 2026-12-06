import "server-only";

import { requireUser } from "@/lib/auth";
import { periodStart, todayZurich } from "@/lib/periods";
import { getActiveResolutions, getResolution } from "@/lib/resolutions/queries";
import type { Resolution } from "@/lib/resolutions/types";
import { createClient } from "@/lib/supabase/server";

import type { CheckinRow } from "./progress";

export type TodayItem = {
  resolution: Resolution;
  periodStart: string;
  count: number;
  amountChf: number;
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

// Active resolutions with the check-ins of their current period.
export async function getTodayItems(): Promise<{ today: string; items: TodayItem[] }> {
  // Read the session first: the date must be computed per request.
  const resolutions = await getActiveResolutions();
  const today = todayZurich();
  const current = (r: Resolution) => periodStart(today, r.kind === "savings" ? "monthly" : r.cadence);
  const checkins = await loadCheckins(
    resolutions.map((r) => r.id),
    [periodStart(today, "weekly"), periodStart(today, "monthly")],
  );

  const items = resolutions.map((resolution) => {
    const p = current(resolution);
    const row = checkins.find((c) => c.resolution_id === resolution.id && c.period_start === p);
    return {
      resolution,
      periodStart: p,
      count: row?.count ?? 0,
      amountChf: Number(row?.amount_chf ?? 0),
    };
  });
  return { today, items };
}

// Active resolutions with all their check-ins, for the year overview.
export async function getYearData() {
  const resolutions = await getActiveResolutions();
  const today = todayZurich();
  const checkins = await loadCheckins(resolutions.map((r) => r.id));
  return { today, resolutions, checkins };
}

// One resolution with all its check-ins, for the detail page.
export async function getResolutionHistory(id: string) {
  const resolution = await getResolution(id);
  if (!resolution) return null;
  const today = todayZurich();
  const checkins = await loadCheckins([resolution.id]);
  return { today, resolution, checkins };
}
