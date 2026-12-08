import { periodStart, todayZurich } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

import { isRestPeriod, type RestRow } from "./rest";

export type RestartRow = {
  resolution_id: string;
  restarted_at: string;
  previous_target: number | null;
  new_target: number | null;
};

// A restart as the period it happened in, with the goals around it.
export type RestartMark = { start: string; previous: number | null; next: number | null };

export function restartMarks(resolution: Resolution, restarts: RestartRow[]): RestartMark[] {
  return restarts
    .filter((r) => r.resolution_id === resolution.id)
    .map((r) => ({
      start: periodStart(todayZurich(new Date(r.restarted_at)), resolution.cadence),
      previous: r.previous_target,
      next: r.new_target,
    }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

// The goal that applied in a period: the "before" goal of the first restart
// after it, otherwise today's goal.
export function targetFor(resolution: Resolution, marks: RestartMark[], start: string) {
  const later = marks.find((m) => m.start > start && m.previous !== null);
  return later?.previous ?? resolution.target_per_period ?? 1;
}

// The period before the current one.
export function previousPeriodStart(today: string, cadence: Resolution["cadence"]) {
  const current = periodStart(today, cadence);
  const day = new Date(`${current}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return periodStart(day.toISOString().slice(0, 10), cadence);
}

// "Paused": the last finished period missed its goal, the resolution was
// active for that whole period, it was no rest, and there was no restart
// in this period yet.
export function isPaused(
  resolution: Resolution,
  counts: Map<string, number>,
  marks: RestartMark[],
  today: string,
  rest: RestRow[] = [],
) {
  if (resolution.kind !== "habit") return false;
  const current = periodStart(today, resolution.cadence);
  const last = previousPeriodStart(today, resolution.cadence);
  // Started during the last period (or later): no full period to judge yet.
  if (last < resolution.start_date) return false;
  if (marks.some((m) => m.start === current)) return false;
  if (isRestPeriod(last, resolution.cadence, rest)) return false;
  return (counts.get(last) ?? 0) < targetFor(resolution, marks, last);
}

// Periods from the last restart on (empty list when never restarted).
export function sinceLastRestart(marks: RestartMark[]) {
  return marks.at(-1)?.start ?? null;
}
