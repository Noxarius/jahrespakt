import { periodStart, periodStartsBetween, YEAR_END } from "@/lib/periods";
import type { Resolution } from "@/lib/resolutions/types";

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
};

export type SavingsYearStats = {
  kind: "savings";
  saved: number;
  goal: number;
};

export type YearStats = HabitYearStats | SavingsYearStats;

// Habit: periods reached / periods so far. The running period only counts
// once it is reached, so a half-finished week never looks like a miss.
export function habitYearStats(
  resolution: Resolution,
  checkins: CheckinRow[],
  today: string,
): HabitYearStats {
  if (today < resolution.start_date) {
    return { kind: "habit", notStarted: true, done: 0, counted: 0 };
  }
  const target = resolution.target_per_period ?? 1;
  const counts = new Map(
    checkins
      .filter((c) => c.resolution_id === resolution.id)
      .map((c) => [c.period_start, c.count]),
  );
  const lastDay = today < YEAR_END ? today : YEAR_END;
  const current = periodStart(today, resolution.cadence);

  let done = 0;
  let counted = 0;
  for (const p of periodStartsBetween(resolution.start_date, lastDay, resolution.cadence)) {
    const reached = (counts.get(p) ?? 0) >= target;
    if (p === current && !reached) continue;
    counted += 1;
    if (reached) done += 1;
  }
  return { kind: "habit", notStarted: false, done, counted };
}

// Savings: everything deposited so far against the goal.
export function savingsYearStats(resolution: Resolution, checkins: CheckinRow[]): SavingsYearStats {
  const saved = checkins
    .filter((c) => c.resolution_id === resolution.id)
    .reduce((sum, c) => sum + Number(c.amount_chf ?? 0), 0);
  return { kind: "savings", saved, goal: Number(resolution.savings_target_chf ?? 0) };
}

export function yearStats(resolution: Resolution, checkins: CheckinRow[], today: string): YearStats {
  return resolution.kind === "savings"
    ? savingsYearStats(resolution, checkins)
    : habitYearStats(resolution, checkins, today);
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
