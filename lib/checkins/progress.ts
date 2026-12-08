import { periodStart, periodStartsBetween, YEAR_END, YEAR_START } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

import { restartMarks, sinceLastRestart, targetFor, type RestartRow } from "./restarts";
import { isRestPeriod, mergeRest, type RestRow } from "./rest";

export type CheckinRow = {
  resolution_id: string;
  period_start: string;
  count: number;
  amount_chf: number | string | null;
};

export type HabitYearStats = {
  kind: "habit";
  notStarted: boolean;
  done: number;
  counted: number;
  // Reached periods since the last restart; null if never restarted.
  sinceRestart: number | null;
};

export type SavingsYearStats = {
  kind: "savings";
  saved: number;
  goal: number;
};

export type YearStats = HabitYearStats | SavingsYearStats;

// Habit: periods reached / periods so far. The running period only counts
// once it is reached, so a half-finished week never looks like a miss.
// Each period is judged by the goal that applied at the time (restarts).
// Rest periods that were not reached anyway are left out entirely.
export function habitYearStats(
  resolution: Resolution,
  checkins: CheckinRow[],
  today: string,
  restarts: RestartRow[] = [],
  rest: RestRow[] = [],
): HabitYearStats {
  if (today < resolution.start_date) {
    return { kind: "habit", notStarted: true, done: 0, counted: 0, sinceRestart: null };
  }
  const marks = restartMarks(resolution, restarts);
  const restartedFrom = sinceLastRestart(marks);
  const counts = new Map(
    checkins
      .filter((c) => c.resolution_id === resolution.id)
      .map((c) => [c.period_start, c.count]),
  );
  const lastDay = today < YEAR_END ? today : YEAR_END;
  const current = periodStart(today, resolution.cadence);
  const restRanges = mergeRest(rest);

  let done = 0;
  let counted = 0;
  let sinceRestart = 0;
  for (const p of periodStartsBetween(resolution.start_date, lastDay, resolution.cadence)) {
    const reached = (counts.get(p) ?? 0) >= targetFor(resolution, marks, p);
    if (p === current && !reached) continue;
    if (!reached && isRestPeriod(p, resolution.cadence, restRanges)) continue;
    counted += 1;
    if (reached) done += 1;
    if (reached && restartedFrom && p >= restartedFrom) sinceRestart += 1;
  }
  return { kind: "habit", notStarted: false, done, counted, sinceRestart: restartedFrom ? sinceRestart : null };
}

// Savings: everything deposited so far against the goal.
export function savingsYearStats(resolution: Resolution, checkins: CheckinRow[]): SavingsYearStats {
  const saved = checkins
    .filter((c) => c.resolution_id === resolution.id)
    .reduce((sum, c) => sum + Number(c.amount_chf ?? 0), 0);
  return { kind: "savings", saved, goal: Number(resolution.savings_target_chf ?? 0) };
}

export function yearStats(
  resolution: Resolution,
  checkins: CheckinRow[],
  today: string,
  restarts: RestartRow[] = [],
  rest: RestRow[] = [],
): YearStats {
  return resolution.kind === "savings"
    ? savingsYearStats(resolution, checkins)
    : habitYearStats(resolution, checkins, today, restarts, rest);
}

// Encouraging one-liners. Never frames a missed period as failure.
export function encouragement(stats: YearStats, cadence: Resolution["cadence"]) {
  const unit = cadence === "weekly" ? "Woche" : "Monat";
  if (stats.kind === "savings") {
    if (stats.goal > 0 && stats.saved >= stats.goal) return "Ziel erreicht – stark gemacht!";
    if (stats.saved === 0) return "Der erste Franken ist der wichtigste.";
    return "Jeder Franken bringt dich näher ans Ziel.";
  }
  if (stats.notStarted) return "Bald geht's los – du bist bereit.";
  if (stats.counted === 0) return `Deine erste ${unit} läuft – du schaffst das!`;
  const ratio = stats.done / stats.counted;
  if (ratio >= 0.8) return "Stark – du ziehst richtig durch!";
  if (ratio >= 0.5) return "Gut unterwegs – bleib dran!";
  return `Jede neue ${unit} ist ein frischer Start.`;
}

export type PeriodState = "reached" | "open" | "pause" | "rest" | "current" | "future" | "inactive";

export type PeriodCell = { start: string; state: PeriodState; count: number; restart: boolean };

// One cell per period of 2027 for the elevation profile. "open" = past and
// not reached (neutral, never a failure); "pause" = missed before a restart;
// "rest" = completely in rest days (also planned ones); "inactive" = before
// the start. `restart` marks the period of a restart.
export function periodCells(
  resolution: Resolution,
  checkins: CheckinRow[],
  today: string,
  restarts: RestartRow[] = [],
  rest: RestRow[] = [],
): PeriodCell[] {
  const marks = restartMarks(resolution, restarts);
  const counts = new Map(
    checkins.filter((c) => c.resolution_id === resolution.id).map((c) => [c.period_start, c.count]),
  );
  const current = periodStart(today, resolution.cadence);
  const first = periodStart(resolution.start_date, resolution.cadence);
  const restRanges = mergeRest(rest);
  return periodStartsBetween(YEAR_START, YEAR_END, resolution.cadence).map((start) => {
    const count = counts.get(start) ?? 0;
    let state: PeriodState;
    if (count >= targetFor(resolution, marks, start)) state = "reached";
    else if (start < first) state = "inactive";
    else if (isRestPeriod(start, resolution.cadence, restRanges)) state = "rest";
    else if (start === current) state = "current";
    else if (start > current) state = "future";
    else if (marks.some((m) => m.start > start)) state = "pause";
    else state = "open";
    return { start, state, count, restart: marks.some((m) => m.start === start) };
  });
}
