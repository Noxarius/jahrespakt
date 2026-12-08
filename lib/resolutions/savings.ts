import { formatChf } from "@/lib/format";

const GOAL_YEAR = 2027;

// Current year and month (1-12) in Europe/Zurich.
function zurichYearMonth(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Zurich",
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month") };
}

// Months left in 2027 including the current one; 12 before 2027, at least 1.
export function remainingMonths2027(now = new Date()) {
  const { year, month } = zurichYearMonth(now);
  if (year < GOAL_YEAR) return 12;
  if (year > GOAL_YEAR) return 1;
  return 12 - month + 1;
}

// Divides an amount over months, rounded UP to 5 Rappen (Swiss cash
// rounding) so the goal is reached. Integer Rappen avoid float errors.
export function perMonthChf(amountChf: number, months: number) {
  const rappen = Math.max(0, Math.round(amountChf * 100));
  if (rappen === 0) return 0;
  return (Math.ceil(rappen / (Math.max(1, months) * 5)) * 5) / 100;
}

// Monthly amount for a goal at creation time.
// `months` comes from remainingMonths2027(), computed on the server per request.
export function monthlySavingsAmount(targetChf: number, months: number) {
  return perMonthChf(targetChf, months);
}

export type SavingsPlan = {
  goal: number;
  saved: number;
  percent: number;
  remaining: number;
  // Months still to save in, after this month if it already has a deposit.
  monthsLeft: number;
  // "Noch CHF X pro Monat bis Ende 2027"; null when nothing is left to save
  // or no month is left.
  perMonth: number | null;
  // Planned amount for the running month (stable within the month).
  monthStep: number;
};

// `months` = remainingMonths2027() (including the running month).
// `inGoalYear` is false during the warm-up in December 2026.
export function savingsPlan({
  goal,
  saved,
  thisMonth,
  months,
  inGoalYear,
}: {
  goal: number;
  saved: number;
  thisMonth: number;
  months: number;
  inGoalYear: boolean;
}): SavingsPlan {
  const remaining = Math.max(0, Math.round((goal - saved) * 100) / 100);
  const monthsLeft = thisMonth > 0 && inGoalYear ? months - 1 : months;
  const percent = goal > 0 ? Math.min(100, Math.floor((saved / goal) * 100)) : 0;
  return {
    goal,
    saved,
    percent,
    remaining,
    monthsLeft,
    perMonth: remaining > 0 && monthsLeft > 0 ? perMonthChf(remaining, monthsLeft) : null,
    monthStep: perMonthChf(goal - (saved - thisMonth), months),
  };
}

export const MILESTONES = [25, 50, 75, 100] as const;

// Highest milestone crossed when the percentage goes from `before` to `after`.
export function crossedMilestone(before: number, after: number) {
  return [...MILESTONES].reverse().find((m) => before < m && after >= m) ?? null;
}

export function describeMonthlySavings(targetChf: number, months: number) {
  return `${formatChf(monthlySavingsAmount(targetChf, months))} pro Monat (${months} ${
    months === 1 ? "Monat" : "Monate"
  } bis Ende 2027)`;
}
