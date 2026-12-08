import { nextPeriodStart } from "@/lib/periods";
import type { Cadence } from "@/lib/resolutions/types";

// Rest days (holidays, illness, …). A period that lies completely in rest
// days is a "Rast": it counts neither as reached nor as a pause, not for
// the altitude and not for "von X bisher". Partly covered periods count
// as usual. If you reach your goal during a rest anyway, it still counts.

export const REST_REASONS = ["ferien", "krank", "anderes"] as const;
export type RestReason = (typeof REST_REASONS)[number];

export const REST_REASON_LABELS: Record<RestReason, string> = {
  ferien: "Ferien",
  krank: "Krank",
  anderes: "Anderes",
};

export type RestRow = { starts_on: string; ends_on: string };

const DAY_MS = 24 * 60 * 60 * 1000;

function shift(date: string, days: number) {
  return new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

// Sorted, non-overlapping ranges; touching ranges (Fri–Sun + Mon–Fri) merge.
export function mergeRest(rows: RestRow[]): RestRow[] {
  const sorted = rows
    .filter((r) => r.ends_on >= r.starts_on)
    .map((r) => ({ starts_on: r.starts_on, ends_on: r.ends_on }))
    .sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  const merged: RestRow[] = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    if (last && range.starts_on <= shift(last.ends_on, 1)) {
      if (range.ends_on > last.ends_on) last.ends_on = range.ends_on;
    } else {
      merged.push(range);
    }
  }
  return merged;
}

export function periodEnd(start: string, cadence: Cadence) {
  return shift(nextPeriodStart(start, cadence), -1);
}

// True if every day of the period lies in rest days.
export function isRestPeriod(start: string, cadence: Cadence, rest: RestRow[]) {
  const end = periodEnd(start, cadence);
  return mergeRest(rest).some((r) => r.starts_on <= start && r.ends_on >= end);
}
